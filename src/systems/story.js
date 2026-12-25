import { COLS, MAX_STAMINA, SHOP, TILE } from "../config/world.js";
import { store, getNpcHearts, getSeasonInfo } from "../state/gameState.js";
import { AudioFX } from "./audio.js";
import { showToast } from "../ui/hud.js";
import { closeDialogue, openDialogue } from "../ui/dialogue.js";

/**
 * Cerita 5 Babak "Rute Timur" (Pak Darma & Pedagang Keliling Raka)
 * beserta jadwal kedatangan & menu dagang Raka.
 */
export const DARMA_POS = {
  tx: SHOP.x1 + 1,
  ty: SHOP.y2 + 1,
  x: (SHOP.x1 + 1.0) * TILE,
  y: (SHOP.y2 + 0.55) * TILE,
};

const RAKA_PARK_X = 17.5 * TILE;
const RAKA_Y = 4.25 * TILE;

export const merchant = {
  state: "away", // "away" | "entering" | "parked" | "leaving"
  lastDay: null,
  x: (COLS + 0.6) * TILE,
  y: RAKA_Y,
  visitsToday: false,
  arrivalMin: 390, // 06:30
  leaveMin: 1140, // 19:00
  walkTimer: 0,
  bought: {},
};

export function getRT(st = store.state) {
  if (!st.ruteTimur) {
    st.ruteTimur = {
      act: 1,
      earnedSeason: 0,
      honestStart: null,
      brokerChoice: null,
      darmaCold: false,
      rakaDiscount: false,
      seen: {},
    };
  }
  return st.ruteTimur;
}

export function setupMerchantForToday() {
  const st = store.state;
  const rt = getRT(st);
  const { isFestival } = getSeasonInfo(st);

  merchant.lastDay = st.day;
  merchant.state = "away";
  merchant.x = (COLS + 0.6) * TILE;
  merchant.y = RAKA_Y;
  merchant.bought = {};

  // Raka datang di hari cerita penting (Hari 1-2 jika belum Act 2, Hari 5, Hari 7/Festival, atau tiap 3 hari)
  const storyVisit =
    (!rt.seen.act2 && st.day >= 1) ||
    (st.day >= 5 && !rt.seen.act4) ||
    ((st.day >= 7 || isFestival) && !rt.seen.act5);
  merchant.visitsToday = storyVisit || st.day % 3 === 0;
  merchant.arrivalMin = st.day === 1 ? 375 : 420; // Hari 1 datang cepat (06:15), lainnya 07:00
  merchant.leaveMin = 1140; // Pulang 19:00
}

export function tickMerchant(dtSec) {
  const st = store.state;
  if (merchant.lastDay !== st.day) {
    setupMerchantForToday();
  }
  if (!merchant.visitsToday) return;

  if (merchant.state === "away" && st.minutes >= merchant.arrivalMin && st.minutes < merchant.leaveMin) {
    merchant.state = "entering";
    showToast("🎒 Raka si Pedagang Keliling baru tiba dari jalur timur!");
  } else if (merchant.state === "entering") {
    merchant.x -= 95 * dtSec;
    merchant.walkTimer += dtSec * 8;
    if (merchant.x <= RAKA_PARK_X) {
      merchant.x = RAKA_PARK_X;
      merchant.state = "parked";
      merchant.walkTimer = 0;
    }
  } else if (merchant.state === "parked" && st.minutes >= merchant.leaveMin) {
    merchant.state = "leaving";
  } else if (merchant.state === "leaving") {
    merchant.x += 95 * dtSec;
    merchant.walkTimer += dtSec * 8;
    if (merchant.x >= (COLS + 0.8) * TILE) {
      merchant.state = "away";
      merchant.visitsToday = false;
    }
  }
}

export function hasDarmaStory() {
  const st = store.state;
  const rt = getRT(st);
  const { isFestival } = getSeasonInfo(st);
  if (!rt.seen.act1) return true;
  if (rt.seen.act2 && !rt.seen.act3 && (rt.earnedSeason >= 250 || st.gold >= 300 || st.coop.chickens >= 1)) {
    return true;
  }
  if ((st.day >= 7 || isFestival) && !rt.seen.act5) return true;
  return false;
}

export function hasRakaStory() {
  const st = store.state;
  const rt = getRT(st);
  const { isFestival } = getSeasonInfo(st);
  if (merchant.state !== "parked") return false;
  if (!rt.seen.act2) return true;
  if (st.day >= 5 && !rt.seen.act4) return true;
  if ((st.day >= 7 || isFestival) && !rt.seen.act5) return true;
  return false;
}

function playAct1(openModal) {
  const st = store.state;
  const rt = getRT(st);
  openDialogue(
    "👨‍🌾 Pak Darma",
    "Oh, jadi kamu yang ambil lahan sebelah? Dulu udah dua orang dari kota nyoba di situ. Yang pertama kabur pas musim hujan, yang kedua nyerah gara-gara pegel.",
    [
      {
        label: "Jujur saya juga belum tahu kuat atau nggak, Pak.",
        cls: "green",
        onClick: () => {
          rt.seen.act1 = true;
          rt.honestStart = "honest";
          rt.act = Math.max(rt.act, 2);
          st.npc.points = Math.min(100, st.npc.points + 5);
          AudioFX.harvest();
          store.save();
          store.notify();
          openDialogue(
            "👨‍🌾 Pak Darma",
            "Baguslah, nggak sok pintar. Bibit ada di kios kalau butuh. Jangan lupa disiram sebelum tidur, percuma ditanam kalau dibiarin kering.",
            [
              { label: "🏪 Lihat Kios", onClick: () => { closeDialogue(); openModal("shop", "seeds"); } },
              { label: "Tutup", onClick: closeDialogue },
            ]
          );
        },
      },
      {
        label: "Tenang Pak, saya beda sama mereka.",
        cls: "secondary",
        onClick: () => {
          rt.seen.act1 = true;
          rt.honestStart = "bold";
          rt.act = Math.max(rt.act, 2);
          store.save();
          store.notify();
          openDialogue(
            "👨‍🌾 Pak Darma",
            "Halah, yang dulu juga ngomongnya persis gitu. Ya udah, buktiin aja pas panen pertama nanti.",
            [
              { label: "🏪 Lihat Kios", onClick: () => { closeDialogue(); openModal("shop", "seeds"); } },
              { label: "Tutup", onClick: closeDialogue },
            ]
          );
        },
      },
    ]
  );
}

function playAct2() {
  const rt = getRT();
  openDialogue(
    "🎒 Raka",
    "Wih, ada orang ternyata! Kirain kebun ini masih kosong. Kenalin, aku Raka—biasa keliling bawa barang dari kota lewat jalan timur.",
    [
      {
        label: "Lanjut",
        cls: "secondary",
        onClick: () => {
          openDialogue(
            "🎒 Raka",
            "Sebenarnya aku mampir cuma ngecek sisa rute. Bos pengepul di kota mau matiin jalur timur bulan depan—nggak nutup bensin katanya, kiriman dari desa ini makin dikit.",
            [
              {
                label: "Kalau ditutup, hasil kebun di sini dijual ke mana?",
                cls: "green",
                onClick: () => {
                  rt.seen.act2 = true;
                  rt.act = Math.max(rt.act, 3);
                  store.save();
                  store.notify();
                  openDialogue(
                    "🎒 Raka",
                    "Ya itu masalahnya. Selama masih ada yang rutin ngisi kotak jual, aku masih punya alasan buat nahan bosku. Nih, cek dulu barang bawaanku hari ini.",
                    [{ label: "🎒 Lihat Dagangan", cls: "green", onClick: openRakaTrade }]
                  );
                },
              },
              {
                label: "Lihat daganganmu dulu deh, Ka.",
                onClick: () => {
                  rt.seen.act2 = true;
                  rt.act = Math.max(rt.act, 3);
                  store.save();
                  store.notify();
                  openRakaTrade();
                },
              },
            ]
          );
        },
      },
    ]
  );
}

function playAct3() {
  const st = store.state;
  const rt = getRT(st);
  openDialogue(
    "👨‍🌾 Pak Darma",
    "Lumayan juga kamu. Masih bangun pagi, kebun mulai kelihatan bentuknya. Kirain minggu ini koper udah nongol lagi di depan pintu.",
    [
      {
        label: "Lanjut",
        cls: "secondary",
        onClick: () => {
          openDialogue(
            "👨‍🌾 Pak Darma",
            "Istriku udah pindah ikut anak di kota dua tahun lalu. Aku masih buka kios ini bukan karena untung gede... tapi kalau toko bibit tutup, desa ini beneran selesai.",
            [
              {
                label: "Bapak nggak pernah kepikiran ikut pindah ke kota?",
                cls: "green",
                onClick: () => {
                  rt.seen.act3 = true;
                  rt.act = Math.max(rt.act, 4);
                  st.npc.points = Math.min(100, st.npc.points + 8);
                  st.seeds.strawberry = (st.seeds.strawberry || 0) + 2;
                  AudioFX.harvest();
                  store.save();
                  store.notify();
                  openDialogue(
                    "👨‍🌾 Pak Darma",
                    "Pernah. Seminggu di sana malah susah tidur, terlalu berisik. Mungkin kita sama-sama lagi nyari tempat tenang aja. Nih, bawa 2 bibit stroberi sisa kemarin.",
                    [{ label: "Makasih, Pak. (+2 Bibit Stroberi)", cls: "green", onClick: closeDialogue }]
                  );
                },
              },
              {
                label: "Kalau jalur timur ditutup, kios Bapak gimana?",
                cls: "secondary",
                onClick: () => {
                  rt.seen.act3 = true;
                  rt.act = Math.max(rt.act, 4);
                  st.npc.points = Math.min(100, st.npc.points + 5);
                  st.seeds.strawberry = (st.seeds.strawberry || 0) + 2;
                  AudioFX.harvest();
                  store.save();
                  store.notify();
                  openDialogue(
                    "👨‍🌾 Pak Darma",
                    "Ya buntu. Makanya aku cuma butuh satu musim lagi yang hasilnya kelihatan, biar pengepul nggak jadi nutup rute. Nih, tanam 2 bibit stroberi ini biar makin cepet muter.",
                    [{ label: "Siap, Pak. (+2 Bibit Stroberi)", cls: "green", onClick: closeDialogue }]
                  );
                },
              },
            ]
          );
        },
      },
    ]
  );
}

function playAct4() {
  const rt = getRT();
  openDialogue(
    "🎒 Raka",
    "Eh, bentar—sebelum lihat barang. Aku bawa titipan pesan. Ada makelar kota yang lagi nawar lahan pinggir desa buat gudang logistik, termasuk lahanmu. Harganya jauh di atas modal awalmu.",
    [
      {
        label: "Lanjut",
        cls: "secondary",
        onClick: () => {
          openDialogue(
            "🎒 Raka",
            "Aku cuma nyampein karena kenal orangnya. Kalau kamu jual sekarang, kamu bisa balik kota bawa duit bersih. Tapi ya... habis itu jalan timur beneran jadi jalan truk.",
            [
              {
                label: "Nggak deh, Ka. Saya baru aja ngerasa tidur nyenyak di sini.",
                cls: "green",
                onClick: () => {
                  rt.seen.act4 = true;
                  rt.brokerChoice = "stay";
                  rt.rakaDiscount = true;
                  rt.act = Math.max(rt.act, 5);
                  AudioFX.upgrade();
                  store.save();
                  store.notify();
                  openDialogue(
                    "🎒 Raka",
                    "Haha, kuduga sih. Ya udah, nanti aku bilang ke dia lahannya nggak dijual. Khusus buat yang keras kepala, barang bawaanku kupotong 25%!",
                    [{ label: "🎒 Lihat Dagangan", cls: "green", onClick: openRakaTrade }]
                  );
                },
              },
              {
                label: "Saya pikir-pikir dulu, Ka. Duit segitu nggak kecil.",
                cls: "secondary",
                onClick: () => {
                  rt.seen.act4 = true;
                  rt.brokerChoice = "hesitate";
                  rt.darmaCold = true;
                  rt.act = Math.max(rt.act, 5);
                  store.save();
                  store.notify();
                  openDialogue(
                    "🎒 Raka",
                    "Wajar kok, nggak ada yang salah mikirin hidup sendiri. Kabarin aja nanti... cuma hati-hati, gosip di desa kecil cepet banget nyebarnya.",
                    [{ label: "🎒 Lihat Dagangan", onClick: openRakaTrade }]
                  );
                },
              },
            ]
          );
        },
      },
    ]
  );
}

function playAct5() {
  const st = store.state;
  const rt = getRT(st);
  const enough = rt.earnedSeason >= 300 || st.gold >= 400 || st.coop.chickens >= 1;

  const rakaLine = enough
    ? "Barusan aku rekap kirimanmu dari kotak jual musim ini. Angkanya cukup buat bikin bos pengepul nunda penutupan rute timur—minimal sampai musim depan."
    : "Kiriman musim ini sebenarnya masih agak tipis, tapi untungnya bosku masih mau kasih waktu satu musim lagi sebelum beneran nutup rute timur.";

  openDialogue("🎒 Raka — Akhir Musim 1", rakaLine, [
    {
      label: "Lanjut",
      cls: "green",
      onClick: () => {
        rt.seen.act5 = true;
        rt.act = 6;
        const wasCold = rt.darmaCold;
        rt.darmaCold = false;
        st.seeds.corn = (st.seeds.corn || 0) + (enough ? 3 : 2);
        if (enough) st.gold += 38;
        st.npc.points = Math.min(100, st.npc.points + 15);
        AudioFX.upgrade();
        store.save();
        store.notify();

        const darmaLine = wasCold
          ? "Maaf soal kemarin yang agak ketus. Ternyata kamu beneran bertahan. Nih, bawa bibit jagung buat musim panas—mataharinya lebih nyengat, jangan mati duluan tanamannya."
          : "Nih, ambil bibit jagung buat musim depan. Di musim panas nanti cuacanya lebih nyengat, jangan mati duluan tanamannya.";

        openDialogue("👨‍🌾 Pak Darma", darmaLine, [
          {
            label: enough ? "Siap, Pak! (+3 Bibit Jagung, +38G)" : "Siap, Pak! (+2 Bibit Jagung)",
            cls: "green",
            onClick: closeDialogue,
          },
        ]);
      },
    },
  ]);
}

export function openRakaTrade() {
  const st = store.state;
  const rt = getRT(st);
  const disc = rt.rakaDiscount ? 0.75 : 1;
  const deals = [
    {
      id: "tonic",
      name: "🧪 Ramuan +50⚡",
      cost: Math.round(45 * disc),
      apply: () => {
        st.stamina = Math.min(MAX_STAMINA, st.stamina + 50);
        showToast("⚡ Stamina pulih +50!");
      },
    },
    {
      id: "fertilizer",
      name: "✨ Pupuk Kilat Semua Tanaman +1 Hr",
      cost: Math.round(90 * disc),
      apply: () => {
        for (const p of Object.values(st.farm)) if (p.crop) p.growth += 1;
        showToast("✨ Semua tanaman tumbuh 1 hari lebih cepat!");
      },
    },
    {
      id: "feedpack",
      name: "🌾 Pakan x5 Promo",
      cost: Math.round(30 * disc),
      apply: () => {
        st.coop.feed += 5;
        showToast("🌾 Dapat 5 Pakan Ternak!");
      },
    },
  ];

  const choices = deals.map((d) => ({
    label: merchant.bought[d.id] ? `✅ ${d.name} (Habis)` : `${d.name} (${d.cost}G)`,
    cls: "green",
    disabled: !!merchant.bought[d.id] || st.gold < d.cost,
    onClick: () => {
      if (merchant.bought[d.id] || st.gold < d.cost) return;
      st.gold -= d.cost;
      merchant.bought[d.id] = true;
      d.apply();
      AudioFX.coin();
      store.save();
      store.notify();
      openRakaTrade();
    },
  }));
  choices.push({ label: "Tutup", onClick: closeDialogue });

  const intro = rt.rakaDiscount
    ? "Khusus buat yang milih bertahan di sini, kuberi potongan harga 25%."
    : "Ini barang yang kubawa lewat rute timur hari ini. Aku di sini sampai jam 19:00.";
  openDialogue("🎒 Raka — Pedagang Keliling", intro, choices);
}

export function interactDarma(openModal) {
  const st = store.state;
  const rt = getRT(st);
  const { season, isFestival } = getSeasonInfo(st);

  if (!rt.seen.act1) return playAct1(openModal);
  if (rt.seen.act2 && !rt.seen.act3 && (rt.earnedSeason >= 250 || st.gold >= 300 || st.coop.chickens >= 1)) {
    return playAct3();
  }
  if ((st.day >= 7 || isFestival) && !rt.seen.act5) return playAct5();

  const hearts = getNpcHearts(st);
  let msg = `Halo! Musim ${season.name} begini pas banget buat bercocok tanam.`;
  if (rt.darmaCold) msg = "Oh, kamu. Kalau butuh bibit ambil aja di kios.";
  else if (isFestival) msg = `Selamat ${season.festivalName}! Jual hasil panenmu hari ini, harganya naik 50%!`;
  else if (st.weather === "rain") msg = "Hujan turun nih, kebunmu otomatis basah semua hari ini.";
  else if (hearts >= 3) msg = "Kebunmu makin ramai aja! Ada yang bisa kubantu?";

  openDialogue("👨‍🌾 Pak Darma", msg, [
    { label: "🏪 Buka Kios", onClick: () => { closeDialogue(); openModal("shop", "seeds"); } },
    {
      label: st.npc.talkedToday ? "💬 Sudah Ngobrol" : "💬 Ngobrol (+5 ❤️)",
      cls: "secondary",
      disabled: st.npc.talkedToday,
      onClick: () => {
        st.npc.talkedToday = true;
        st.npc.points = Math.min(100, st.npc.points + 5);
        AudioFX.harvest();
        store.save();
        store.notify();
        openDialogue("👨‍🌾 Pak Darma", "Makasih sudah mampir ngobrol! Jangan lupa cek papan misi ya.", [
          { label: "Tutup", onClick: closeDialogue },
        ]);
      },
    },
    { label: "🎁 Beri Hadiah", cls: "green", onClick: () => { closeDialogue(); openModal("shop", "npc"); } },
    { label: "Tutup", onClick: closeDialogue },
  ]);
}

export function interactRaka() {
  const st = store.state;
  const rt = getRT(st);
  const { isFestival } = getSeasonInfo(st);

  if (!rt.seen.act2) return playAct2();
  if (st.day >= 5 && !rt.seen.act4) return playAct4();
  if ((st.day >= 7 || isFestival) && !rt.seen.act5) return playAct5();
  return openRakaTrade();
}

export function openRuteTimurJournal() {
  const rt = getRT();
  const notes = [
    { title: "Babak 1: Paling Tahan Seminggu", body: "Baru pindah ke lahan pinggiran desa. Temui Pak Darma di depan kios untuk memulai cerita." },
    { title: "Babak 2: Jalan yang Mau Ditutup", body: "Pak Darma masih ragu kamu bakal betah. Temui Raka si Pedagang Keliling di jalur timur." },
    { title: "Babak 3: Kenapa Masih Buka?", body: "Raka bilang rute timur terancam ditutup. Kumpulkan hasil jual 250G atau beli 1 ayam, lalu temui Pak Darma lagi." },
    { title: "Babak 4: Tawaran dari Kota", body: "Pak Darma bertahan demi menjaga desa tetap hidup. Sekitar Hari ke-5, temui Raka untuk kabar baru dari kota." },
    { title: "Babak 5: Cukup untuk Satu Musim Lagi", body: "Menjelang Hari ke-7 (Festival). Terus isi Shipping Bin dan temui Raka atau Pak Darma saat festival tiba." },
    { title: "Musim 1 Selesai — Rute Timur Bertahan", body: "Pengepul menunda penutupan jalur timur. Kebun dan desa masih punya waktu untuk musim-musim berikutnya!" },
  ];
  const current = notes[Math.min((rt.act || 1) - 1, notes.length - 1)];
  openDialogue(
    `📖 ${current.title}`,
    `${current.body} (Total kiriman musim ini: ${rt.earnedSeason || 0}G)`,
    [{ label: "Tutup", onClick: closeDialogue }]
  );
}
