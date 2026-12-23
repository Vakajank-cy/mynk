// Pedal server: keeps hazard reports from Pedal riders so everyone sees them (like Waze).
// Run it on any computer that is always on:  mynk-server -addr :8660 -data reports.json
// Then put its address (for example https://mynk.example.lt) into Pedal → Settings → Shared reports server.
//
//	GET  /api/reports?s=&w=&n=&e=   reports inside the box
//	POST /api/reports               {id,type,lat,lon}
//	POST /api/reports/{id}/up       still there
//	POST /api/reports/{id}/gone     gone (3 votes remove it)
package main

import (
	"encoding/json"
	"flag"
	"log"
	"net"
	"net/http"
	"os"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"
)

const version = "1.0.0"

type Report struct {
	ID   string  `json:"id"`
	Type string  `json:"type"`
	Lat  float64 `json:"lat"`
	Lon  float64 `json:"lon"`
	At   int64   `json:"at"` // ms
	Up   int     `json:"up"`
	Gone int     `json:"-"`
	By   string  `json:"-"`
}

var (
	types   = map[string]bool{"pothole": true, "glass": true, "works": true, "closed": true, "crossing": true, "traffic": true, "dog": true, "surface": true, "flood": true, "ice": true, "nice": true, "other": true}
	idOK    = regexp.MustCompile(`^[a-z0-9]{6,24}$`)
	mu      sync.Mutex
	reports = map[string]*Report{}
	votes   = map[string]bool{} // ip|id
	limits  = map[string][]time.Time{}
	file    string
	maxAge  = 72 * time.Hour
)

func main() {
	addr := flag.String("addr", ":8660", "address to listen on")
	flag.StringVar(&file, "data", "mynk-reports.json", "file where reports are kept")
	flag.Parse()
	load()
	go func() {
		for range time.Tick(10 * time.Minute) {
			mu.Lock()
			clean()
			save()
			mu.Unlock()
		}
	}()
	mux := http.NewServeMux()
	mux.HandleFunc("/api/reports", cors(list))
	mux.HandleFunc("/api/reports/", cors(vote))
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		w.Write([]byte("Pedal server " + version + " – " + strconv.Itoa(count()) + " reports\n"))
	})
	log.Printf("Pedal server %s on %s, data in %s", version, *addr, file)
	log.Fatal(http.ListenAndServe(*addr, mux))
}

func cors(h http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(204)
			return
		}
		h(w, r)
	}
}

func ip(r *http.Request) string {
	if f := r.Header.Get("X-Forwarded-For"); f != "" {
		return strings.TrimSpace(strings.Split(f, ",")[0])
	}
	h, _, _ := net.SplitHostPort(r.RemoteAddr)
	return h
}

// at most 30 new reports or votes per hour from one address
func allowed(who string) bool {
	now := time.Now()
	keep := limits[who][:0]
	for _, t := range limits[who] {
		if now.Sub(t) < time.Hour {
			keep = append(keep, t)
		}
	}
	if len(keep) >= 30 {
		limits[who] = keep
		return false
	}
	limits[who] = append(keep, now)
	return true
}

func list(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodPost {
		add(w, r)
		return
	}
	q := r.URL.Query()
	f := func(k string, d float64) float64 {
		v, err := strconv.ParseFloat(q.Get(k), 64)
		if err != nil {
			return d
		}
		return v
	}
	s, wst, n, e := f("s", -90), f("w", -180), f("n", 90), f("e", 180)
	mu.Lock()
	clean()
	out := []*Report{}
	for _, rp := range reports {
		if rp.Lat >= s && rp.Lat <= n && rp.Lon >= wst && rp.Lon <= e {
			out = append(out, rp)
		}
		if len(out) >= 500 {
			break
		}
	}
	mu.Unlock()
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(out)
}

func add(w http.ResponseWriter, r *http.Request) {
	var rp Report
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 2048)).Decode(&rp); err != nil || !types[rp.Type] || !idOK.MatchString(rp.ID) || rp.Lat < -90 || rp.Lat > 90 || rp.Lon < -180 || rp.Lon > 180 {
		http.Error(w, "bad report", 400)
		return
	}
	who := ip(r)
	mu.Lock()
	defer mu.Unlock()
	if !allowed(who) {
		http.Error(w, "too many", 429)
		return
	}
	if _, ok := reports[rp.ID]; ok {
		w.WriteHeader(200)
		return
	}
	rp.At, rp.Up, rp.Gone, rp.By = time.Now().UnixMilli(), 0, 0, who
	reports[rp.ID] = &rp
	save()
	w.WriteHeader(201)
}

func vote(w http.ResponseWriter, r *http.Request) {
	parts := strings.Split(strings.TrimPrefix(r.URL.Path, "/api/reports/"), "/")
	if r.Method != http.MethodPost || len(parts) != 2 {
		http.Error(w, "not found", 404)
		return
	}
	id, what := parts[0], parts[1]
	who := ip(r)
	mu.Lock()
	defer mu.Unlock()
	rp := reports[id]
	if rp == nil {
		http.Error(w, "not found", 404)
		return
	}
	if votes[who+"|"+id] || !allowed(who) {
		w.WriteHeader(200)
		return
	}
	votes[who+"|"+id] = true
	switch what {
	case "up":
		rp.Up++
		rp.At = time.Now().UnixMilli() // still there: keep it longer
	case "gone":
		rp.Gone++
		if rp.Gone >= 3 || rp.By == who {
			delete(reports, id)
		}
	default:
		http.Error(w, "bad vote", 400)
		return
	}
	save()
	w.WriteHeader(200)
}

func clean() {
	cut := time.Now().Add(-maxAge).UnixMilli()
	for id, rp := range reports {
		if rp.At < cut {
			delete(reports, id)
		}
	}
	if len(votes) > 100000 {
		votes = map[string]bool{}
	}
}

func count() int { mu.Lock(); defer mu.Unlock(); return len(reports) }

type saved struct {
	Report
	G int    `json:"gone"`
	B string `json:"by"`
}

func save() {
	list := make([]saved, 0, len(reports))
	for _, r := range reports {
		list = append(list, saved{*r, r.Gone, r.By})
	}
	b, _ := json.Marshal(list)
	tmp := file + ".tmp"
	if os.WriteFile(tmp, b, 0o600) == nil {
		os.Rename(tmp, file)
	}
}

func load() {
	b, err := os.ReadFile(file)
	if err != nil {
		return
	}
	var list []saved
	if json.Unmarshal(b, &list) == nil {
		for _, s := range list {
			r := s.Report
			r.Gone, r.By = s.G, s.B
			reports[r.ID] = &r
		}
	}
}
