(function () {
  "use strict";

  /* ========================================================================
     1. STATE & PENYIMPANAN LOKAL (LOCALSTORAGE)
     ======================================================================== */
  var KEYS = {
    entries: "pklog:v3:entries",
    profile: "pklog:v3:profile",
    logo: "pklog:v3:logo",
    logoJur: "pklog:v3:logoJur",
    fotoSiswa: "pklog:v3:fotoSiswa",
    settings: "pklog:v3:settings",
    onboarded: "pklog:v3:onboarded",
  };

  var state = {
    entries: [],
    profile: {
      nama: "",
      email: "",
      nis: "",
      kelas: "",
      jurusan: "",
      ttl: "",
      jk: "",
      agama: "",
      telp: "",
      alamat: "",
      sekolah: "",
      kepsek: "",
      kaprog: "",
      tempat: "",
      alamat_pkl: "",
      guru: "",
      industri: "",
      judul: "",
    },
    logo: "",
    logoJur: "",
    fotoSiswa: "",
    settings: {
      theme: "auto",
      defMasuk: "08:00",
      defPulang: "16:00",
    },
    editId: null,
    prevTidy: null,
  };

  // Helper singkat untuk mengambil elemen berdasarkan ID
  var $ = function (id) {
    return document.getElementById(id);
  };

  // Memuat seluruh data dari localStorage saat aplikasi dibuka
  function loadStorage() {
    try {
      var e = JSON.parse(localStorage.getItem(KEYS.entries) || "[]");
      if (Array.isArray(e)) state.entries = e;

      var p = JSON.parse(localStorage.getItem(KEYS.profile) || "{}");
      if (p && typeof p === "object") {
        Object.keys(state.profile).forEach(function (k) {
          if (p[k]) state.profile[k] = String(p[k]);
        });
      }

      state.logo = localStorage.getItem(KEYS.logo) || "";
      state.logoJur = localStorage.getItem(KEYS.logoJur) || "";
      state.fotoSiswa = localStorage.getItem(KEYS.fotoSiswa) || "";

      var s = JSON.parse(localStorage.getItem(KEYS.settings) || "{}");
      if (s && typeof s === "object") {
        if (s.theme) state.settings.theme = s.theme;
        if (s.defMasuk) state.settings.defMasuk = s.defMasuk;
        if (s.defPulang) state.settings.defPulang = s.defPulang;
      }
    } catch (err) {
      toast("Penyimpanan browser terbatas.");
    }
  }

  // Menyimpan daftar entri jurnal ke localStorage
  function saveEntries() {
    try {
      localStorage.setItem(KEYS.entries, JSON.stringify(state.entries));
    } catch (e) {}
  }

  // Menyimpan profil beserta aset gambar (logo & pas foto)
  function saveProfile() {
    try {
      localStorage.setItem(KEYS.profile, JSON.stringify(state.profile));
      if (state.logo) localStorage.setItem(KEYS.logo, state.logo);
      else localStorage.removeItem(KEYS.logo);
      if (state.logoJur) localStorage.setItem(KEYS.logoJur, state.logoJur);
      else localStorage.removeItem(KEYS.logoJur);
      if (state.fotoSiswa)
        localStorage.setItem(KEYS.fotoSiswa, state.fotoSiswa);
      else localStorage.removeItem(KEYS.fotoSiswa);
    } catch (e) {
      toast("Gagal menyimpan profil.");
    }
  }

  // Menyimpan pengaturan tema dan jam kerja default
  function saveSettings() {
    try {
      localStorage.setItem(KEYS.settings, JSON.stringify(state.settings));
    } catch (e) {}
  }

  /* ========================================================================
     2. NOTIFIKASI TOAST & DIALOG KONFIRMASI KUSTOM
     ======================================================================== */
  function toast(msg) {
    var el = $("toast");
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () {
      el.classList.remove("on");
    }, 2200);
  }

  function askConfirm(title, text, onYes) {
    $("confirmTitle").textContent = title;
    $("confirmText").textContent = text;
    var ov = $("confirmOverlay");
    ov.classList.add("active");

    var cleanup = function () {
      ov.classList.remove("active");
      $("confirmYes").onclick = null;
      $("confirmNo").onclick = null;
    };
    $("confirmNo").onclick = cleanup;
    $("confirmYes").onclick = function () {
      cleanup();
      onYes();
    };
  }

  /* ========================================================================
     3. ONBOARDING: SPLASH SCREEN SEKEJAP -> FORM IDENTITAS AWAL
     ======================================================================== */
  function triggerOnboarding() {
    var wOv = $("welcomeOverlay");
    var lOv = $("loginOverlay");

    // Reset animasi progress bar jika dipanggil ulang saat logout
    var bar = wOv.querySelector(".splash-bar i");
    bar.style.animation = "none";
    bar.offsetHeight;
    bar.style.animation = "";

    wOv.classList.add("active");

    // Muncul ~1.15 detik lalu otomatis berpindah ke form login
    setTimeout(function () {
      wOv.classList.remove("active");
      $("loginNama").value = state.profile.nama || "";
      $("loginEmail").value = state.profile.email || "";
      setTimeout(function () {
        lOv.classList.add("active");
        $("loginNama").focus();
      }, 220);
    }, 1150);
  }

  function initOnboarding() {
    var isOnboarded =
      localStorage.getItem(KEYS.onboarded) === "1" && state.profile.nama;
    if (!isOnboarded) {
      triggerOnboarding();
    }

    $("loginForm").onsubmit = function (ev) {
      ev.preventDefault();
      var nama = $("loginNama").value.trim();
      var email = $("loginEmail").value.trim();
      if (!nama || !email) {
        toast("Isi nama dan email terlebih dahulu.");
        return;
      }
      state.profile.nama = nama;
      state.profile.email = email;
      saveProfile();
      localStorage.setItem(KEYS.onboarded, "1");
      $("loginOverlay").classList.remove("active");
      syncProfileUI();
      switchTab("jurnal");
      toast("Selamat datang, " + nama.split(" ")[0] + "!");
    };
  }

  /* ========================================================================
     4. NAVIGASI TAB, INDIKATOR PIL & DETEKSI KEYBOARD MOBILE
     ======================================================================== */
  function moveNavIndicator(activeBtn) {
    var indicator = $("navIndicator");
    if (!indicator || !activeBtn) return;
    indicator.style.width = activeBtn.offsetWidth + "px";
    indicator.style.height = activeBtn.offsetHeight + "px";
    indicator.style.transform =
      "translate(" +
      activeBtn.offsetLeft +
      "px, " +
      activeBtn.offsetTop +
      "px)";
  }

  function switchTab(tabName) {
    var activeBtn = null;
    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      var isMatch = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("active", isMatch);
      if (isMatch) activeBtn = btn;
    });
    document.querySelectorAll(".tab-panel").forEach(function (panel) {
      panel.classList.toggle("active", panel.id === "tab-" + tabName);
    });
    moveNavIndicator(activeBtn);
    if (tabName === "laporan") updateReportSummary();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".nav-btn").forEach(function (btn) {
    btn.onclick = function () {
      switchTab(btn.getAttribute("data-tab"));
    };
  });

  window.addEventListener("resize", function () {
    var activeBtn = document.querySelector(".nav-btn.active");
    moveNavIndicator(activeBtn);
  });

  // Sembunyikan bottom bar di perangkat mobile saat keyboard aktif
  function updateKeyboardState() {
    if (window.innerWidth >= 768) {
      document.body.classList.remove("kb-open");
      return;
    }
    var ae = document.activeElement;
    var isInputFocused =
      ae &&
      (ae.tagName === "TEXTAREA" ||
        (ae.tagName === "INPUT" &&
          ["text", "email", "number", "tel", "search"].indexOf(ae.type) !==
            -1));
    var viewportShrunk = window.visualViewport
      ? window.visualViewport.height < window.innerHeight * 0.78
      : false;
    document.body.classList.toggle(
      "kb-open",
      Boolean(isInputFocused || viewportShrunk),
    );
  }

  document.addEventListener("focusin", updateKeyboardState);
  document.addEventListener("focusout", function () {
    setTimeout(updateKeyboardState, 120);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", updateKeyboardState);
  }

  /* ========================================================================
     5. TEMA TAMPILAN (LIGHT / DARK / AUTO)
     ======================================================================== */
  function applyTheme(mode) {
    state.settings.theme = mode;
    saveSettings();
    var root = document.documentElement;
    if (mode === "light") {
      root.setAttribute("data-theme", "light");
      $("themeStatusText").textContent = "Mode Terang aktif";
    } else if (mode === "dark") {
      root.setAttribute("data-theme", "dark");
      $("themeStatusText").textContent = "Mode Gelap aktif";
    } else {
      root.removeAttribute("data-theme");
      $("themeStatusText").textContent = "Otomatis mengikuti perangkat";
    }

    ["Light", "Dark", "Auto"].forEach(function (t) {
      var btn = $("theme" + t + "Btn");
      var active = mode === t.toLowerCase();
      btn.classList.toggle("sec", !active);
    });
  }

  $("themeLightBtn").onclick = function () {
    applyTheme("light");
  };
  $("themeDarkBtn").onclick = function () {
    applyTheme("dark");
  };
  $("themeAutoBtn").onclick = function () {
    applyTheme("auto");
  };

  /* ========================================================================
     6. UTILITAS TANGGAL, DURASI JAM & PERAPI KALIMAT OTOMATIS
     ======================================================================== */
  function todayStr() {
    var d = new Date();
    var z = function (n) {
      return String(n).padStart(2, "0");
    };
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  }

  function mins(a, b) {
    var x = a.split(":"),
      y = b.split(":");
    var d = +y[0] * 60 + +y[1] - (+x[0] * 60 + +x[1]);
    return d > 0 ? d : 0;
  }

  function fmtH(m) {
    var h = Math.floor(m / 60),
      r = m % 60;
    return r ? h + " j " + r + " m" : h + " jam";
  }

  function dl(s) {
    var p = s.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }

  function fmtDate(s) {
    var d = dl(s);
    return {
      day: d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
      wk: d.toLocaleDateString("id-ID", { weekday: "long" }),
      yr: d.getFullYear(),
    };
  }

  function longD(s) {
    return dl(s).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function monN(k) {
    return dl(k + "-01").toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });
  }

  function hrs(m) {
    return Math.round(m / 6) / 10;
  }

  // Kamus konversi kata kerja santai & singkatan ke bahasa laporan baku
  var VERB = {
    setting: "melakukan konfigurasi",
    seting: "melakukan konfigurasi",
    nyetting: "melakukan konfigurasi",
    config: "melakukan konfigurasi",
    konfigurasi: "melakukan konfigurasi",
    install: "menginstal",
    instal: "menginstal",
    nginstall: "menginstal",
    pasang: "memasang",
    masang: "memasang",
    cek: "memeriksa",
    ngecek: "memeriksa",
    periksa: "memeriksa",
    benerin: "memperbaiki",
    betulin: "memperbaiki",
    perbaiki: "memperbaiki",
    bantu: "membantu",
    bantuin: "membantu",
    bikin: "membuat",
    bkin: "membuat",
    buat: "membuat",
    ngerjain: "mengerjakan",
    kerjain: "mengerjakan",
    belajar: "mempelajari",
    catat: "mencatat",
    nyatat: "mencatat",
    rapiin: "merapikan",
    rapihin: "merapikan",
    tes: "menguji",
    test: "menguji",
    ngetes: "menguji",
    ganti: "mengganti",
    gantiin: "mengganti",
    hapus: "menghapus",
    update: "memperbarui",
    upgrade: "meningkatkan",
    scan: "memindai",
    backup: "mencadangkan",
    lihat: "mengamati",
    liat: "mengamati",
    susun: "menyusun",
    nyusun: "menyusun",
    input: "menginput",
    print: "mencetak",
    ngeprint: "mencetak",
    pindahin: "memindahkan",
    pindah: "memindahkan",
    ikut: "mengikuti",
    troubleshooting: "melakukan pemecahan masalah",
    monitoring: "melakukan pemantauan",
    maintenance: "melakukan perawatan",
    instalasi: "melakukan instalasi",
    perbaikan: "melakukan perbaikan",
    observasi: "melakukan observasi",
  };

  var WORD = {
    gak: "tidak",
    nggak: "tidak",
    ga: "tidak",
    tdk: "tidak",
    udah: "sudah",
    sdh: "sudah",
    blm: "belum",
    aja: "saja",
    bgt: "sekali",
    krn: "karena",
    karna: "karena",
    krna: "karena",
    yg: "yang",
    dgn: "dengan",
    dg: "dengan",
    sm: "dengan",
    utk: "untuk",
    tp: "tetapi",
    lg: "sedang",
    jd: "menjadi",
    kmrn: "kemarin",
    pc: "PC",
    wifi: "WiFi",
    lan: "LAN",
    ip: "IP",
    dns: "DNS",
    dhcp: "DHCP",
    vlan: "VLAN",
    mikrotik: "Mikrotik",
    cisco: "Cisco",
    linux: "Linux",
    windows: "Windows",
    hp: "HP",
  };

  function clean(w) {
    return w.toLowerCase().replace(/[.,!?]+$/, "");
  }

  function fixOne(s) {
    var tk = s.split(/\s+/),
      out = [],
      link = { dan: 1, lalu: 1, terus: 1, trus: 1, kemudian: 1 };
    for (var i = 0; i < tk.length; i++) {
      var raw = tk[i],
        lw = clean(raw),
        next = tk[i + 1] ? clean(tk[i + 1]) : "";
      if (i === 0 && VERB[lw]) {
        out.push(VERB[lw]);
        continue;
      }
      if (link[lw] && VERB[next]) {
        if (lw === "dan") out.push("dan");
        else {
          if (out.length)
            out[out.length - 1] =
              out[out.length - 1].replace(/[.,]+$/, "") + ",";
          out.push("kemudian");
        }
        tk[i + 1] = VERB[next];
        continue;
      }
      out.push(WORD[lw] || raw);
    }
    var r = out.join(" ").replace(/\s+/g, " ").trim();
    r = r.charAt(0).toUpperCase() + r.slice(1);
    if (r && !/[.!?]$/.test(r)) r += ".";
    return r;
  }

  function tidy(text) {
    var parts = [];
    text.split(/[\n;]+/).forEach(function (line) {
      line = line.trim();
      if (!line) return;
      var first = true;
      line.split(/,\s+/).forEach(function (seg) {
        seg = seg.trim();
        if (!seg) return;
        if (!first && !VERB[clean(seg.split(/\s+/)[0])])
          parts[parts.length - 1] += ", " + seg;
        else parts.push(seg);
        first = false;
      });
    });
    return parts.map(fixOne).join(" ");
  }

  /* ========================================================================
     7. CRUD JURNAL HARIAN & ANIMASI STATISTIK
     ======================================================================== */
  function pulseStat(boxId) {
    var box = $(boxId);
    if (!box) return;
    box.classList.remove("bump");
    box.offsetHeight;
    box.classList.add("bump");
    setTimeout(function () {
      box.classList.remove("bump");
    }, 320);
  }

  function renderJournals(animateBump) {
    var list = $("journalList");
    list.textContent = "";

    var sorted = state.entries.slice().sort(function (a, b) {
      return a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : 0;
    });

    var total = 0;
    sorted.forEach(function (e) {
      total += mins(e.masuk, e.pulang);
    });
    $("statDays").textContent = sorted.length;
    $("statHours").textContent = hrs(total);
    updateReportSummary();

    if (animateBump) {
      pulseStat("boxDays");
      pulseStat("boxHours");
    }

    if (!sorted.length) {
      var em = document.createElement("div");
      em.className = "empty-state";
      em.textContent = "Belum ada jurnal tersimpan.";
      list.appendChild(em);
      return;
    }

    sorted.forEach(function (e, idx) {
      var f = fmtDate(e.tgl);
      var it = document.createElement("div");
      it.className = "log-item";
      it.style.animationDelay = Math.min(idx * 45, 270) + "ms";

      var d = document.createElement("div");
      d.className = "log-date";
      var st = document.createElement("strong");
      st.textContent = f.day;
      var sm = document.createElement("small");
      sm.textContent = f.wk;
      d.appendChild(st);
      d.appendChild(sm);

      var c = document.createElement("div");
      c.className = "log-body";
      var p = document.createElement("p");
      p.textContent = e.kegiatan;
      c.appendChild(p);

      if (e.kendala) {
        var k = document.createElement("div");
        k.className = "log-kendala";
        k.textContent = "Kendala: " + e.kendala;
        c.appendChild(k);
      }

      var m = document.createElement("div");
      m.className = "log-meta";
      var t = document.createElement("span");
      t.textContent =
        e.masuk + " – " + e.pulang + " (" + fmtH(mins(e.masuk, e.pulang)) + ")";

      var btns = document.createElement("div");
      btns.className = "btn-group";
      var be = document.createElement("button");
      be.type = "button";
      be.className = "btn sec sm";
      be.textContent = "Edit";
      be.onclick = function () {
        startEdit(e.id);
      };

      var bd = document.createElement("button");
      bd.type = "button";
      bd.className = "btn del sm";
      bd.textContent = "Hapus";
      bd.onclick = function () {
        askConfirm(
          "Hapus Jurnal",
          "Hapus jurnal tanggal " + f.day + " " + f.yr + "?",
          function () {
            state.entries = state.entries.filter(function (x) {
              return x.id !== e.id;
            });
            if (state.editId === e.id) resetForm();
            saveEntries();
            renderJournals(true);
            toast("Jurnal dihapus");
          },
        );
      };

      btns.appendChild(be);
      btns.appendChild(bd);
      m.appendChild(t);
      m.appendChild(btns);
      c.appendChild(m);
      it.appendChild(d);
      it.appendChild(c);
      list.appendChild(it);
    });
  }

  function resetForm() {
    state.editId = null;
    state.prevTidy = null;
    $("journalForm").reset();
    $("tgl").value = todayStr();
    $("masuk").value = state.settings.defMasuk || "08:00";
    $("pulang").value = state.settings.defPulang || "16:00";
    $("saveJournalBtn").textContent = "Simpan Jurnal";
    $("cancelEditBtn").hidden = true;
    $("undoTidyBtn").hidden = true;
  }

  function startEdit(id) {
    var e = state.entries.filter(function (x) {
      return x.id === id;
    })[0];
    if (!e) return;
    state.editId = id;
    $("tgl").value = e.tgl;
    $("masuk").value = e.masuk;
    $("pulang").value = e.pulang;
    $("kegiatan").value = e.kegiatan;
    $("kendala").value = e.kendala || "";
    $("saveJournalBtn").textContent = "Simpan Perubahan";
    $("cancelEditBtn").hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $("journalForm").onsubmit = function (ev) {
    ev.preventDefault();
    var tgl = $("tgl").value,
      masuk = $("masuk").value,
      pulang = $("pulang").value;
    var keg = $("kegiatan").value.trim(),
      knd = $("kendala").value.trim();

    if (!keg) {
      toast("Isi kegiatan hari ini dulu");
      return;
    }
    if (mins(masuk, pulang) === 0) {
      toast("Jam pulang harus lebih akhir dari jam masuk");
      return;
    }

    var doSave = function () {
      if (state.editId) {
        state.entries = state.entries.map(function (x) {
          return x.id === state.editId
            ? {
                id: x.id,
                tgl: tgl,
                masuk: masuk,
                pulang: pulang,
                kegiatan: keg,
                kendala: knd,
              }
            : x;
        });
        toast("Perubahan disimpan");
      } else {
        state.entries.push({
          id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          tgl: tgl,
          masuk: masuk,
          pulang: pulang,
          kegiatan: keg,
          kendala: knd,
        });
        toast("Jurnal disimpan");
      }
      saveEntries();
      renderJournals(true);
      resetForm();
    };

    var dupe = state.entries.filter(function (x) {
      return x.tgl === tgl && x.id !== state.editId;
    })[0];
    if (dupe) {
      askConfirm(
        "Tanggal Sama",
        "Sudah ada jurnal di tanggal ini. Tetap tambahkan?",
        doSave,
      );
    } else {
      doSave();
    }
  };

  $("tidyBtn").onclick = function () {
    var k = $("kegiatan").value,
      n = $("kendala").value;
    if (!k.trim() && !n.trim()) {
      toast("Tulis kegiatan dulu, baru dirapikan");
      return;
    }
    state.prevTidy = { k: k, n: n };
    $("kegiatan").value = tidy(k);
    if (n.trim()) $("kendala").value = tidy(n);
    $("undoTidyBtn").hidden = false;
    toast("Kalimat dirapikan");
  };

  $("undoTidyBtn").onclick = function () {
    if (!state.prevTidy) return;
    $("kegiatan").value = state.prevTidy.k;
    $("kendala").value = state.prevTidy.n;
    state.prevTidy = null;
    $("undoTidyBtn").hidden = true;
  };

  $("cancelEditBtn").onclick = resetForm;

  /* ========================================================================
     8. PROFIL DIRI, LOGO & KOMPRESI GAMBAR OTOMATIS
     ======================================================================== */
  var PF = [
    "nama",
    "email",
    "nis",
    "kelas",
    "jurusan",
    "ttl",
    "jk",
    "agama",
    "telp",
    "alamat",
    "sekolah",
    "kepsek",
    "kaprog",
    "tempat",
    "alamat_pkl",
    "guru",
    "industri",
    "judul",
  ];

  function syncProfileUI() {
    PF.forEach(function (k) {
      var el = $("p_" + k);
      if (el) el.value = state.profile[k] || "";
    });

    var first = (state.profile.nama || "Siswa").trim().split(" ")[0];
    $("greetTitle").textContent = "Halo, " + first + "!";
    $("sideUserName").textContent = state.profile.nama || "Siswa PKL";
    $("sideUserEmail").textContent = state.profile.email || "—";

    if (state.logo) {
      $("logoPrev").src = state.logo;
      $("logoPrev").hidden = false;
      $("logoDelBtn").hidden = false;
    } else {
      $("logoPrev").hidden = true;
      $("logoDelBtn").hidden = true;
    }
    updateReportSummary();
  }

  PF.forEach(function (k) {
    var el = $("p_" + k);
    if (!el) return;
    el.oninput = function () {
      state.profile[k] = el.value;
      saveProfile();
      syncProfileUI();
    };
  });

  // Mengubah ukuran gambar ke maks 320px sebelum disimpan ke localStorage agar ringan
  function bindImageUpload(inputId, stateKey, msgText) {
    var inp = $(inputId);
    if (!inp) return;
    inp.onchange = function (ev) {
      var f = ev.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var im = new Image();
        im.onload = function () {
          var s = Math.min(1, 320 / Math.max(im.width, im.height));
          var cv = document.createElement("canvas");
          cv.width = Math.max(1, Math.round(im.width * s));
          cv.height = Math.max(1, Math.round(im.height * s));
          cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
          state[stateKey] = cv.toDataURL("image/png");
          saveProfile();
          syncProfileUI();
          toast(msgText);
        };
        im.onerror = function () {
          toast("File gambar tidak bisa dibaca");
        };
        im.src = r.result;
      };
      r.readAsDataURL(f);
      ev.target.value = "";
    };
  }

  bindImageUpload("logoInput", "logo", "Logo sekolah disimpan");
  bindImageUpload("logoJurInput", "logoJur", "Logo jurusan disimpan");
  bindImageUpload("fotoSiswaInput", "fotoSiswa", "Pas foto 3x4 disimpan");

  $("logoDelBtn").onclick = function () {
    state.logo = "";
    saveProfile();
    syncProfileUI();
    toast("Logo dihapus");
  };

  /* ========================================================================
     9. GENERATOR LAPORAN A4 (PEDOMAN PKL SMK NEGERI 1 GEDANGAN)
     ======================================================================== */
  var REPORT_REQS = [
    { key: "nama", label: "Nama Lengkap" },
    { key: "nis", label: "NIS" },
    { key: "kelas", label: "Kelas" },
    { key: "jurusan", label: "Kompetensi Keahlian" },
    { key: "sekolah", label: "Nama Sekolah" },
    { key: "tempat", label: "Tempat PKL" },
    { key: "guru", label: "Guru Pembimbing" },
    { key: "industri", label: "Pembimbing Industri" },
    { key: "logo", label: "Logo Sekolah" },
  ];

  function getMissingReqs() {
    return REPORT_REQS.filter(function (item) {
      if (item.key === "logo") return !state.logo;
      return !(state.profile[item.key] && state.profile[item.key].trim());
    });
  }

  function updateReportSummary() {
    $("repStatDays").textContent = state.entries.length + " Hari";
    var missing = getMissingReqs();
    var totalReq = REPORT_REQS.length;
    var doneCount = totalReq - missing.length;

    $("repStatProfil").textContent =
      missing.length === 0 ? "Lengkap" : doneCount + "/" + totalReq + " Terisi";
    $("repReqTitle").textContent =
      missing.length === 0
        ? "Semua Syarat Profil Lengkap"
        : "Lengkapi " +
          missing.length +
          " Data Berikut Sebelum Membuat Laporan:";
    $("goProfilBtn").hidden = missing.length === 0;

    var tagsWrap = $("repReqTags");
    tagsWrap.textContent = "";
    REPORT_REQS.forEach(function (item) {
      var isOk =
        item.key === "logo"
          ? Boolean(state.logo)
          : Boolean(state.profile[item.key] && state.profile[item.key].trim());
      var tag = document.createElement("span");
      tag.className = "req-tag" + (isOk ? " ok" : "");
      tag.textContent = (isOk ? "✓ " : "• ") + item.label;
      tagsWrap.appendChild(tag);
    });

    $("openReportBtn").disabled =
      missing.length > 0 || state.entries.length === 0;
  }

  $("goProfilBtn").onclick = function () {
    switchTab("profil");
    var firstMissing = getMissingReqs()[0];
    if (firstMissing) {
      var target =
        firstMissing.key === "logo"
          ? $("logoInput")
          : $("p_" + firstMissing.key);
      if (target)
        setTimeout(function () {
          target.focus();
        }, 250);
    }
  };

  // Helper DOM builder untuk menyusun halaman laporan A4
  function el(t, c, x, editable) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    if (editable) e.setAttribute("contenteditable", "true");
    return e;
  }

  function ap(p) {
    for (var i = 1; i < arguments.length; i++) {
      if (arguments[i]) p.appendChild(arguments[i]);
    }
    return p;
  }

  function toRoman(num) {
    var map = [
      [10, "x"],
      [9, "ix"],
      [5, "v"],
      [4, "iv"],
      [1, "i"],
    ];
    var res = "";
    for (var i = 0; i < map.length; i++) {
      while (num >= map[i][0]) {
        res += map[i][1];
        num -= map[i][0];
      }
    }
    return res;
  }

  function addPageNum(sec, label) {
    if (!label) return sec;
    var pn = el("div", "pg-num", label, true);
    sec.appendChild(pn);
    return sec;
  }

  function buildReport() {
    var missing = getMissingReqs();
    if (missing.length > 0) {
      toast("Lengkapi " + missing[0].label + " di menu Profil terlebih dahulu");
      switchTab("profil");
      return;
    }

    var es = state.entries.slice().sort(function (a, b) {
      return a.tgl < b.tgl
        ? -1
        : a.tgl > b.tgl
          ? 1
          : a.masuk < b.masuk
            ? -1
            : 1;
    });
    if (!es.length) {
      toast("Isi jurnal dulu sebelum membuat laporan");
      return;
    }

    var R = $("rsheet");
    R.textContent = "";

    var mo = {},
      ord = [];
    es.forEach(function (e) {
      var k = e.tgl.slice(0, 7);
      if (!mo[k]) {
        mo[k] = [];
        ord.push(k);
      }
      mo[k].push(e);
    });

    var prof = state.profile;
    var first = es[0].tgl,
      last = es[es.length - 1].tgl;
    var bulanTahun = dl(last)
      .toLocaleDateString("id-ID", { month: "long", year: "numeric" })
      .toUpperCase();
    var nama = (prof.nama || "NAMA PESERTA").toUpperCase();
    var tempat = (prof.tempat || "NAMA PERUSAHAAN / DU/DI").toUpperCase();
    var jurusan = (prof.jurusan || "KOMPETENSI KEAHLIAN").toUpperCase();
    var judul = (
      prof.judul || "PELAKSANAAN PRAKTIK KERJA LAPANGAN PADA " + jurusan
    ).toUpperCase();
    var tot = 0;
    es.forEach(function (e) {
      tot += mins(e.masuk, e.pulang);
    });
    function mTot(k) {
      var m = 0;
      mo[k].forEach(function (e) {
        m += mins(e.masuk, e.pulang);
      });
      return m;
    }

    function makeCover(logoSrc, pageLabel) {
      var c = el("section", "pg cover");
      var top = el("div");
      ap(
        top,
        el("h1", null, "LAPORAN KEGIATAN PRAKTEK KERJA LAPANGAN", true),
        el("p", "ctr", judul, true),
        el("p", "ctr", "DI " + tempat, true),
      );
      var mid = el("div");
      if (logoSrc) {
        var im = el("img", "clogo");
        im.src = logoSrc;
        im.alt = "Logo";
        mid.appendChild(im);
      }
      ap(
        mid,
        el("p", "ctr", "Disusun Oleh:", true),
        el("p", "ctr", nama, true),
        el("p", "ctr", "NIS. " + (prof.nis || "-"), true),
      );
      var bot = el("div");
      ap(
        bot,
        el("p", "ctr", "PEMERINTAH PROVINSI JAWA TIMUR", true),
        el("p", "ctr", "DINAS PENDIDIKAN", true),
        el("p", "ctr", "WILAYAH KABUPATEN MALANG", true),
        el(
          "p",
          "ctr",
          (
            prof.sekolah || "SEKOLAH MENENGAH KEJURUAN NEGERI 1 GEDANGAN"
          ).toUpperCase(),
          true,
        ),
        el("p", "ctr", "KOMPETENSI KEAHLIAN " + jurusan, true),
        el("p", "ctr", bulanTahun, true),
      );
      ap(c, top, mid, bot);
      return addPageNum(c, pageLabel);
    }

    // 1. COVER SAMPUL (Tanpa nomor halaman sesuai pedoman)
    R.appendChild(makeCover(state.logo, ""));

    // 2. COVER DEPAN (Logo jurusan/kompetensi, halaman i)
    R.appendChild(makeCover(state.logoJur || state.logo, toRoman(1)));

    // 3. HALAMAN PENGESAHAN (Halaman ii)
    var s = el("section", "pg");
    var sTop = el("div", "sig-top");
    [
      ["Guru Pembimbing", prof.guru, "NIP. ………………………………"],
      ["Pembimbing Dunia Kerja", prof.industri, "NI.PPPK / Jabatan"],
    ].forEach(function (r) {
      var b = el("div");
      ap(
        b,
        el("p", null, r[0], true),
        el("div", "gap"),
        el("p", null, "( " + (r[1] || "………………………………") + " )", true),
        el("p", null, r[2], true),
      );
      sTop.appendChild(b);
    });
    var sBot = el("div", "sig-bot");
    ap(
      sBot,
      el("p", null, "Mengetahui,", true),
      el("p", null, "Kepala Program Keahlian " + (prof.jurusan || ""), true),
      el("div", "gap"),
      el("p", null, "( " + (prof.kaprog || "………………………………") + " )", true),
      el("p", null, "NIP / NI.PPPK. ………………………………", true),
    );
    ap(
      s,
      el("h2", "ctr", "HALAMAN PENGESAHAN", true),
      el("p", "ctr", "Laporan Kegiatan Praktek Kerja Lapangan", true),
      el("p", "ctr", judul, true),
      el("p", "ctr", "DI " + tempat, true),
      el(
        "p",
        "ctr",
        "Disusun Oleh: " + nama + " (NIS. " + (prof.nis || "-") + ")",
        true,
      ),
      el(
        "p",
        "ctr",
        "Telah disetujui dan disahkan pada tanggal: " + longD(last),
        true,
      ),
      sTop,
      sBot,
    );
    R.appendChild(addPageNum(s, toRoman(2)));

    // 4. IDENTITAS PESERTA PKL (Halaman iii)
    var idSec = el("section", "pg");
    idSec.appendChild(el("h2", "ctr", "IDENTITAS PESERTA PKL", true));
    var idGrid = el("div", "id-grid");
    [
      ["NIS", prof.nis || "-"],
      ["Nama Peserta Prakerin", prof.nama || "-"],
      [
        "Kelas / Kompetensi",
        (prof.kelas || "-") + " / " + (prof.jurusan || "-"),
      ],
      ["Tempat, Tanggal Lahir", prof.ttl || "………………………………"],
      ["Jenis Kelamin", prof.jk || "………………………………"],
      ["Agama", prof.agama || "………………………………"],
      ["Alamat Domisili", prof.alamat || "………………………………"],
      ["No. Telepon / HP", prof.telp || "………………………………"],
      ["Tempat PKL (DU/DI)", prof.tempat || "-"],
    ].forEach(function (row) {
      ap(
        idGrid,
        el("div", null, row[0]),
        el("div", null, ":"),
        el("div", null, row[1], true),
      );
    });
    idSec.appendChild(idGrid);

    var idBot = el("div", "id-bottom");
    var fotoBox = el("div", "foto34");
    if (state.fotoSiswa) {
      var fImg = el("img");
      fImg.src = state.fotoSiswa;
      fImg.alt = "Pas Foto 3x4";
      fotoBox.appendChild(fImg);
    } else {
      fotoBox.textContent = "Pas Foto\n3 x 4 cm\n(Bg Biru)";
      fotoBox.setAttribute("contenteditable", "true");
    }
    var signSelf = el("div");
    ap(
      signSelf,
      el("p", "no-ind", "Malang, " + longD(last), true),
      el("p", "no-ind", "Peserta PKL,", true),
      el("div", "gap"),
      el("p", "no-ind", nama, true),
    );
    ap(idBot, fotoBox, signSelf);
    idSec.appendChild(idBot);
    R.appendChild(addPageNum(idSec, toRoman(3)));

    // 5. KATA PENGANTAR (Halaman iv)
    var kp = el("section", "pg");
    ap(
      kp,
      el("h2", "ctr", "KATA PENGANTAR", true),
      el(
        "p",
        null,
        "Puji syukur penulis panjatkan kepada Tuhan Yang Maha Esa yang telah memberikan rahmat dan karunia-Nya, sehingga penulis dapat menyelesaikan laporan hasil pelaksanaan Praktik Kerja Lapangan (PKL) ini dengan baik.",
        true,
      ),
      el(
        "p",
        null,
        "Laporan Praktik Kerja Lapangan ini disusun sebagai bukti telah berakhirnya kegiatan PKL di " +
          (prof.tempat || "tempat praktik") +
          " yang telah dilaksanakan pada periode " +
          longD(first) +
          " sampai dengan " +
          longD(last) +
          ". Laporan ini juga menjadi salah satu syarat untuk menunjang kompetensi keahlian pada bidang " +
          (prof.jurusan || "kejuruan") +
          ".",
        true,
      ),
      el(
        "p",
        null,
        "Dengan selesainya laporan PKL ini tidak terlepas dari dukungan dan bantuan oleh banyak pihak baik dari segi moril maupun materil. Maka dalam kesempatan ini perkenankanlah penulis mengucapkan terima kasih kepada:",
        true,
      ),
    );
    var olKp = el("ol");
    [
      (prof.kepsek || "Kepala " + (prof.sekolah || "SMK Negeri 1 Gedangan")) +
        ", selaku Kepala " +
        (prof.sekolah || "SMK Negeri 1 Gedangan") +
        ".",
      (prof.kaprog || "Kepala Program Keahlian " + (prof.jurusan || "")) +
        ", selaku Kepala Program Keahlian.",
      (prof.guru || "Guru Pembimbing") + ", selaku pembimbing dari sekolah.",
      (prof.industri || "Pembimbing Industri") +
        ", selaku pembimbing industri dari " +
        (prof.tempat || "DU/DI") +
        ".",
      "Seluruh staf dan rekan-rekan di " + (prof.tempat || "tempat PKL") + ".",
      "Kedua orang tua serta teman-teman yang selalu memberikan dukungan dan motivasi kepada penulis.",
    ].forEach(function (item) {
      olKp.appendChild(el("li", null, item, true));
    });
    kp.appendChild(olKp);
    ap(
      kp,
      el(
        "p",
        null,
        "Penulis menyadari bahwa masih banyak kekurangan serta keterbatasan dari laporan ini, baik dari materi maupun teknik penyajiannya. Oleh karena itu, penulis mengharapkan masukan dan saran yang membangun demi penyempurnaan laporan ini.",
        true,
      ),
    );
    var kpSign = el("div");
    kpSign.style.marginLeft = "55%";
    kpSign.style.marginTop = "8mm";
    ap(
      kpSign,
      el("p", "no-ind", "Malang, " + longD(last), true),
      el("p", "no-ind", "Penyusun,", true),
      el("div", "gap"),
      el("p", "no-ind", nama, true),
    );
    kp.appendChild(kpSign);
    R.appendChild(addPageNum(kp, toRoman(4)));

    // 6. DAFTAR ISI (Halaman v)
    var tocSec = el("section", "pg");
    tocSec.appendChild(el("h2", "ctr", "DAFTAR ISI", true));
    function addTocRow(target, label, pageVal, isSub) {
      var r = el("div", "toc" + (isSub ? " sub-toc" : ""));
      ap(
        r,
        el("span", null, label, true),
        el("i"),
        el("span", null, pageVal, true),
      );
      target.appendChild(r);
    }
    [
      ["COVER DEPAN", "i", false],
      ["HALAMAN PENGESAHAN", "ii", false],
      ["IDENTITAS PESERTA PKL", "iii", false],
      ["KATA PENGANTAR", "iv", false],
      ["DAFTAR ISI", "v", false],
      ["DAFTAR TABEL", "vi", false],
      ["DAFTAR GAMBAR", "vii", false],
      ["BAB I PENDAHULUAN", "1", false],
      ["1.1. Latar Belakang", "1", true],
      ["1.2. Rumusan Masalah", "1", true],
      ["1.3. Batasan Masalah", "1", true],
      ["1.4. Tujuan", "2", true],
      ["1.5. Manfaat", "2", true],
      ["1.6. Waktu dan Tempat Pelaksanaan PKL", "2", true],
      ["BAB II PROFIL PERUSAHAAN (DU/DI)", "3", false],
      ["2.1. Identitas Perusahaan dan Peta Lokasi", "3", true],
      ["2.2. Profil Perusahaan", "3", true],
      ["2.3. Tujuan Perusahaan (Visi dan Misi)", "3", true],
      ["2.4. Struktur Organisasi", "3", true],
      ["BAB III KAJIAN TEORI", "4", false],
      ["BAB IV KEGIATAN KHUSUS & JURNAL KEGIATAN", "5", false],
      ["4.1. Tahapan Pelaksanaan Kegiatan Inti", "5", true],
      ["4.2. Hasil Akhir Kegiatan / Project", "5", true],
      ["4.3. Jurnal Kegiatan Harian & Rekapitulasi PKL", "6", true],
      ["BAB V PENUTUP", String(6 + ord.length), false],
      ["5.1. Kesimpulan", String(6 + ord.length), true],
      ["5.2. Saran", String(6 + ord.length), true],
      ["DAFTAR PUSTAKA", "-", false],
      ["LAMPIRAN", "-", false],
    ].forEach(function (r) {
      addTocRow(tocSec, r[0], r[1], r[2]);
    });
    R.appendChild(addPageNum(tocSec, toRoman(5)));

    // 7. DAFTAR TABEL (Halaman vi)
    var dtSec = el("section", "pg");
    dtSec.appendChild(el("h2", "ctr", "DAFTAR TABEL", true));
    ord.forEach(function (k, i) {
      addTocRow(
        dtSec,
        "Tabel 4." + (i + 1) + " Jurnal Kegiatan Bulan " + monN(k),
        String(6 + i),
        false,
      );
    });
    addTocRow(
      dtSec,
      "Tabel 4." +
        (ord.length + 1) +
        " Rekapitulasi Kehadiran dan Jam Kerja PKL",
      String(6 + ord.length),
      false,
    );
    R.appendChild(addPageNum(dtSec, toRoman(6)));

    // 8. DAFTAR GAMBAR (Halaman vii)
    var dgSec = el("section", "pg");
    dgSec.appendChild(el("h2", "ctr", "DAFTAR GAMBAR", true));
    addTocRow(
      dgSec,
      "Gambar 2.1 Denah Lokasi " + (prof.tempat || "Perusahaan"),
      "3",
      false,
    );
    addTocRow(
      dgSec,
      "Gambar 2.2 Struktur Organisasi " + (prof.tempat || "Perusahaan"),
      "3",
      false,
    );
    addTocRow(dgSec, "Gambar 4.1 Dokumentasi Hasil Kegiatan PKL", "5", false);
    R.appendChild(addPageNum(dgSec, toRoman(7)));

    var pageNum = 1;

    // 9. BAB I PENDAHULUAN (Halaman 1 - 2)
    var b1 = el("section", "pg");
    ap(
      b1,
      el("h2", "ctr", "BAB I\nPENDAHULUAN", true),
      el("h3", null, "1.1. Latar Belakang", true),
      el(
        "p",
        null,
        "Sekolah Menengah Kejuruan (SMK) merupakan satuan pendidikan yang bertujuan menghasilkan lulusan kompeten yang siap bekerja sesuai bidang keahliannya. Praktik Kerja Lapangan (PKL) diselenggarakan sebagai sarana pembelajaran langsung di dunia kerja untuk menyelaraskan kompetensi sekolah dengan standar operasional di industri.",
        true,
      ),
      el(
        "p",
        null,
        "Pelaksanaan PKL di " +
          (prof.tempat || "tempat praktik") +
          " dipilih karena relevan dengan konsentrasi keahlian " +
          (prof.jurusan || "yang dipelajari") +
          ", sehingga peserta didik dapat mengasah keterampilan teknis (hard skills) maupun etos kerja profesional (soft skills) secara nyata.",
        true,
      ),
      el("h3", null, "1.2. Rumusan Masalah", true),
    );
    var rmList = el("ol");
    [
      "Bagaimana alur kerja dan standar operasional yang diterapkan di " +
        (prof.tempat || "tempat PKL") +
        "?",
      "Bagaimana tahapan pelaksanaan kegiatan inti sesuai judul laporan selama mengikuti PKL?",
      "Kendala apa saja yang dihadapi selama pelaksanaan PKL serta bagaimana solusi penyelesaiannya?",
    ].forEach(function (x) {
      rmList.appendChild(el("li", null, x, true));
    });
    b1.appendChild(rmList);
    ap(
      b1,
      el("h3", null, "1.3. Batasan Masalah", true),
      el(
        "p",
        null,
        "Pembahasan dalam laporan ini dibatasi pada ruang lingkup pekerjaan dan kegiatan praktik yang dilaksanakan penulis selama periode PKL di " +
          (prof.tempat || "tempat praktik") +
          ", khususnya terkait " +
          (prof.judul || "bidang kompetensi keahlian") +
          ".",
        true,
      ),
    );
    R.appendChild(addPageNum(b1, String(pageNum++)));

    var b1b = el("section", "pg");
    ap(b1b, el("h3", null, "1.4. Tujuan", true));
    var tjList = el("ol");
    [
      "Menerapkan dan mengembangkan ilmu pengetahuan serta keterampilan yang diperoleh di " +
        (prof.sekolah || "sekolah") +
        " ke dalam dunia kerja nyata.",
      "Menumbuhkan sikap profesional, disiplin, tanggung jawab, serta budaya kerja industri.",
      "Menyusun pertanggungjawaban tertulis atas seluruh kegiatan harian yang telah dilaksanakan selama PKL.",
    ].forEach(function (x) {
      tjList.appendChild(el("li", null, x, true));
    });
    b1b.appendChild(tjList);
    ap(
      b1b,
      el("h3", null, "1.5. Manfaat", true),
      el(
        "p",
        null,
        "Pelaksanaan PKL memberikan manfaat bagi peserta didik dalam meningkatkan kompetensi dan kesiapan kerja, bagi sekolah dalam menyelaraskan kurikulum dengan kebutuhan industri, serta bagi dunia kerja dalam menjalin kemitraan pembinaan sumber daya manusia.",
        true,
      ),
      el("h3", null, "1.6. Waktu dan Tempat Pelaksanaan PKL", true),
      el(
        "p",
        null,
        "Kegiatan Praktik Kerja Lapangan ini dilaksanakan mulai tanggal " +
          longD(first) +
          " sampai dengan " +
          longD(last) +
          " (total " +
          es.length +
          " hari aktif / " +
          hrs(tot) +
          " jam kerja), bertempat di " +
          (prof.tempat || "-") +
          (prof.alamat_pkl ? ", beralamat di " + prof.alamat_pkl : "") +
          ".",
        true,
      ),
    );
    R.appendChild(addPageNum(b1b, String(pageNum++)));

    // 10. BAB II PROFIL PERUSAHAAN (Halaman 3)
    var b2 = el("section", "pg");
    ap(
      b2,
      el("h2", "ctr", "BAB II\nPROFIL PERUSAHAAN (DU/DI)", true),
      el("h3", null, "2.1. Identitas Perusahaan dan Peta Lokasi", true),
      el(
        "p",
        "no-ind",
        "Nama Perusahaan / Instansi : " + (prof.tempat || "-"),
        true,
      ),
      el(
        "p",
        "no-ind",
        "Alamat Perusahaan : " + (prof.alamat_pkl || "………………………………"),
        true,
      ),
      el(
        "p",
        "no-ind",
        "Pembimbing Industri : " + (prof.industri || "-"),
        true,
      ),
      el("p", "no-ind", "Kontak / Website / Email : ………………………………", true),
      el("h3", null, "2.2. Profil Perusahaan", true),
      el(
        "p",
        null,
        (prof.tempat || "Perusahaan tempat PKL") +
          " merupakan instansi/perusahaan yang bergerak di bidang usaha dan layanan profesional sesuai kebutuhan masyarakat dan mitra kerja. (Ketuk paragraf ini untuk menambahkan sejarah singkat berdirinya perusahaan serta makna logo).",
        true,
      ),
      el("h3", null, "2.3. Tujuan Perusahaan (Visi dan Misi)", true),
      el(
        "p",
        null,
        "Visi: Menjadi perusahaan/instansi yang unggul, profesional, dan terpercaya di bidangnya. Misi: Memberikan layanan berkualitas tinggi, mengutamakan kepuasan mitra, serta terus berinovasi mengikuti perkembangan teknologi.",
        true,
      ),
      el("h3", null, "2.4. Struktur Organisasi", true),
      el(
        "p",
        null,
        "Struktur organisasi di " +
          (prof.tempat || "perusahaan") +
          " dipimpin oleh pimpinan/direktur yang membawahi koordinator divisi teknis, administrasi, dan pembimbing lapangan yang mengarahkan peserta PKL sesuai pembagian tugas (job description).",
        true,
      ),
    );
    R.appendChild(addPageNum(b2, String(pageNum++)));

    // 11. BAB III KAJIAN TEORI (Halaman 4)
    var b3 = el("section", "pg");
    ap(
      b3,
      el("h2", "ctr", "BAB III\nKAJIAN TEORI", true),
      el("h3", null, "3.1. Dasar Teori Kompetensi Keahlian", true),
      el(
        "p",
        null,
        "Pada bagian ini diuraikan landasan teori yang berkaitan langsung dengan kegiatan inti selama pelaksanaan PKL pada kompetensi keahlian " +
          (prof.jurusan || "kejuruan") +
          ". Seluruh prosedur kerja mengacu pada standar operasional prosedur (SOP) industri serta literatur teknis yang relevan.",
        true,
      ),
      el("h3", null, "3.2. Perangkat dan Standar Kerja", true),
      el(
        "p",
        null,
        "Dalam menunjang kelancaran pekerjaan di " +
          (prof.tempat || "tempat praktik") +
          ", digunakan perangkat keras, perangkat lunak, serta peralatan keselamatan kerja sesuai standar industri. (Ketuk bagian ini untuk menambahkan teori spesifik sesuai topik laporanmu).",
        true,
      ),
    );
    R.appendChild(addPageNum(b3, String(pageNum++)));

    // 12. BAB IV KEGIATAN KHUSUS & JURNAL KEGIATAN HARIAN
    var b4 = el("section", "pg");
    ap(
      b4,
      el("h2", "ctr", "BAB IV\nKEGIATAN KHUSUS", true),
      el("h3", null, "4.1. Tahapan Pelaksanaan Kegiatan Inti", true),
      el(
        "p",
        null,
        "Selama melaksanakan PKL di " +
          (prof.tempat || "tempat praktik") +
          ", peserta didik mengikuti tahapan kerja mulai dari persiapan alat dan bahan, pengarahan dari pembimbing industri, pelaksanaan pekerjaan utama, hingga pengujian dan pengecekan kualitas hasil kerja.",
        true,
      ),
      el("h3", null, "4.2. Hasil Akhir Kegiatan / Project", true),
      el(
        "p",
        null,
        "Seluruh tugas dan pekerjaan harian dapat diselesaikan sesuai target waktu dan standar mutu yang ditetapkan oleh pembimbing industri di " +
          (prof.tempat || "perusahaan") +
          ".",
        true,
      ),
    );
    R.appendChild(addPageNum(b4, String(pageNum++)));

    // Tabel Jurnal Harian per Bulan (Otomatis dari PKLog)
    ord.forEach(function (k, idx) {
      var sec = el("section", "pg");
      if (idx === 0) {
        sec.appendChild(
          el("h3", null, "4.3. Jurnal Kegiatan Harian PKL", true),
        );
      }
      sec.appendChild(
        el(
          "p",
          "no-ind",
          "Tabel 4." + (idx + 1) + " Jurnal Kegiatan Bulan " + monN(k),
          true,
        ),
      );
      var tb = el("table", "jt"),
        th = el("thead"),
        hr = el("tr");
      [
        "No",
        "Hari / Tanggal",
        "Jam",
        "Uraian Kegiatan",
        "Kendala",
        "Paraf",
      ].forEach(function (h) {
        hr.appendChild(el("th", null, h));
      });
      th.appendChild(hr);
      tb.appendChild(th);
      var tbd = el("tbody");
      mo[k].forEach(function (e, i) {
        var r = el("tr");
        ap(
          r,
          el("td", "c", String(i + 1)),
          el(
            "td",
            null,
            dl(e.tgl).toLocaleDateString("id-ID", {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
            true,
          ),
          el("td", "c", e.masuk + "–" + e.pulang, true),
          el("td", "k", e.kegiatan, true),
          el("td", "k", e.kendala || "-", true),
          el("td", null, "", true),
        );
        tbd.appendChild(r);
      });
      tb.appendChild(tbd);
      sec.appendChild(tb);
      R.appendChild(addPageNum(sec, String(pageNum++)));
    });

    // Rekapitulasi & BAB V PENUTUP
    var b5 = el("section", "pg");
    b5.appendChild(
      el(
        "p",
        "no-ind",
        "Tabel 4." +
          (ord.length + 1) +
          " Rekapitulasi Kehadiran dan Jam Kerja PKL",
        true,
      ),
    );
    var rt = el("table", "jt"),
      rh = el("thead"),
      rr = el("tr");
    ["Bulan", "Jumlah Hari", "Total Jam"].forEach(function (h) {
      rr.appendChild(el("th", null, h));
    });
    rh.appendChild(rr);
    rt.appendChild(rh);
    var rb = el("tbody");
    ord.forEach(function (k) {
      var r = el("tr");
      ap(
        r,
        el("td", null, monN(k), true),
        el("td", "c", String(mo[k].length) + " hari", true),
        el("td", "c", String(hrs(mTot(k))) + " jam", true),
      );
      rb.appendChild(r);
    });
    var tr2 = el("tr", "tot");
    ap(
      tr2,
      el("td", null, "Total Keseluruhan"),
      el("td", "c", String(es.length) + " hari", true),
      el("td", "c", String(hrs(tot)) + " jam", true),
    );
    rb.appendChild(tr2);
    rt.appendChild(rb);
    b5.appendChild(rt);

    ap(
      b5,
      el("h2", "ctr", "BAB V\nPENUTUP", true),
      el("h3", null, "5.1. Kesimpulan", true),
      el(
        "p",
        null,
        "Berdasarkan pelaksanaan Praktik Kerja Lapangan (PKL) di " +
          (prof.tempat || "tempat praktik") +
          " selama " +
          es.length +
          " hari (" +
          hrs(tot) +
          " jam), penulis memperoleh pengalaman nyata mengenai budaya kerja industri serta peningkatan kompetensi di bidang " +
          (prof.jurusan || "keahlian") +
          ".",
        true,
      ),
      el("h3", null, "5.2. Saran", true),
    );
    var srList = el("ol");
    [
      "Bagi Perusahaan (DU/DI): Diharapkan kerja sama pembinaan peserta PKL dari " +
        (prof.sekolah || "sekolah") +
        " dapat terus berlanjut dengan bimbingan teknis yang terarah.",
      "Bagi Sekolah: Diharapkan pembekalan praktik sebelum penerjunan PKL terus ditingkatkan agar selaras dengan teknologi terbaru di industri.",
      "Bagi Siswa PKL: Diharapkan selalu menjaga kedisiplinan, etika kerja, serta aktif mencatat setiap kegiatan dan kendala di lapangan.",
    ].forEach(function (x) {
      srList.appendChild(el("li", null, x, true));
    });
    b5.appendChild(srList);
    R.appendChild(addPageNum(b5, String(pageNum++)));

    // 13. DAFTAR PUSTAKA (Tanpa nomor halaman sesuai pedoman)
    var dpSec = el("section", "pg");
    ap(
      dpSec,
      el("h2", "ctr", "DAFTAR PUSTAKA", true),
      el(
        "p",
        "no-ind",
        "Fanani, Zainul. 2024. Buku Pedoman Penulisan Laporan Praktik Kerja Lapangan. Malang: SMK Negeri 1 Gedangan.",
        true,
      ),
      el(
        "p",
        "no-ind",
        "Kemendikbudristek. 2022. Panduan Pembelajaran dan Asesmen Kurikulum Merdeka Jenjang SMK/MAK. Jakarta: Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi.",
        true,
      ),
    );
    R.appendChild(dpSec);

    // 14. LAMPIRAN (Tanpa nomor halaman, minimal 4 foto kegiatan sesuai pedoman)
    var lampSec = el("section", "pg");
    ap(
      lampSec,
      el("h2", "ctr", "LAMPIRAN", true),
      el(
        "p",
        "ctr",
        "Dokumentasi Foto Kegiatan Praktik Kerja Lapangan (Minimal 4 Foto)",
        true,
      ),
    );
    var lGrid = el("div", "lamp-grid");
    [1, 2, 3, 4].forEach(function (n) {
      var box = el(
        "div",
        "lamp-box",
        "Gambar Lampiran " +
          n +
          ".\n(Tempel / sisipkan foto kegiatan PKL ke-" +
          n +
          ")",
        true,
      );
      lGrid.appendChild(box);
    });
    lampSec.appendChild(lGrid);
    R.appendChild(lampSec);

    document.body.classList.add("rep-mode");
    window.scrollTo(0, 0);
  }

  $("openReportBtn").onclick = buildReport;
  $("repBackBtn").onclick = function () {
    document.body.classList.remove("rep-mode");
    window.scrollTo(0, 0);
    setTimeout(function () {
      moveNavIndicator(document.querySelector(".nav-btn.active"));
    }, 50);
  };
  $("repPrintBtn").onclick = function () {
    try {
      window.print();
    } catch (e) {
      toast("Gunakan menu cetak browser");
    }
  };

  /* ========================================================================
     10. SETTING: JAM DEFAULT, CADANGKAN/PULIHKAN (.JSON) & AKUN
     ======================================================================== */
  $("defMasuk").onchange = function () {
    state.settings.defMasuk = $("defMasuk").value || "08:00";
    saveSettings();
    if (!state.editId) $("masuk").value = state.settings.defMasuk;
    toast("Jam masuk default disimpan");
  };

  $("defPulang").onchange = function () {
    state.settings.defPulang = $("defPulang").value || "16:00";
    saveSettings();
    if (!state.editId) $("pulang").value = state.settings.defPulang;
    toast("Jam pulang default disimpan");
  };

  $("exportBtn").onclick = function () {
    var blob = new Blob(
      [
        JSON.stringify(
          {
            app: "pklog",
            v: 3,
            profile: state.profile,
            logo: state.logo,
            entries: state.entries,
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "pklog-cadangan-" + todayStr() + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
    }, 1000);
    toast("Data dicadangkan");
  };

  $("importBtn").onclick = function () {
    $("importInput").click();
  };
  $("importInput").onchange = function (ev) {
    var file = ev.target.files[0];
    if (!file) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var j = JSON.parse(r.result),
          inc = Array.isArray(j) ? j : j.entries;
        if (!Array.isArray(inc)) throw 0;
        var have = {};
        state.entries.forEach(function (x) {
          have[x.id] = 1;
        });
        var n = 0;
        inc.forEach(function (x) {
          if (
            x &&
            x.id &&
            x.tgl &&
            x.masuk &&
            x.pulang &&
            x.kegiatan &&
            !have[x.id]
          ) {
            state.entries.push({
              id: String(x.id),
              tgl: x.tgl,
              masuk: x.masuk,
              pulang: x.pulang,
              kegiatan: String(x.kegiatan),
              kendala: String(x.kendala || ""),
            });
            n++;
          }
        });
        if (j.profile && typeof j.profile === "object") {
          PF.forEach(function (k) {
            if (j.profile[k]) state.profile[k] = String(j.profile[k]);
          });
          if (j.logo) state.logo = String(j.logo);
          saveProfile();
          syncProfileUI();
        }
        saveEntries();
        renderJournals(true);
        toast(n + " jurnal dipulihkan");
      } catch (e) {
        toast("File cadangan tidak valid");
      }
    };
    r.readAsText(file);
    ev.target.value = "";
  };

  $("logoutBtn").onclick = function () {
    localStorage.removeItem(KEYS.onboarded);
    triggerOnboarding();
  };

  $("wipeBtn").onclick = function () {
    askConfirm(
      "Reset Total",
      "Hapus permanen seluruh data di perangkat ini?",
      function () {
        Object.keys(KEYS).forEach(function (k) {
          localStorage.removeItem(KEYS[k]);
        });
        location.reload();
      },
    );
  };

  /* ========================================================================
     11. INISIALISASI APLIKASI
     ======================================================================== */
  loadStorage();
  applyTheme(state.settings.theme);
  $("defMasuk").value = state.settings.defMasuk;
  $("defPulang").value = state.settings.defPulang;
  resetForm();
  syncProfileUI();
  renderJournals(false);
  initOnboarding();

  // Posisikan indikator pil navigasi setelah layout dan font siap
  function syncNavIndicator() {
    moveNavIndicator(document.querySelector(".nav-btn.active"));
  }

  requestAnimationFrame(syncNavIndicator);
  window.addEventListener("load", syncNavIndicator);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncNavIndicator);
  }
})();
