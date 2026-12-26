---
title: "Cara Aku Bikin Video AI in 24 Hours dengan Codex dan ElevenLabs"
slug: cara-bikin-video-ai-dengan-codex-dan-elevenlabs
language: id
description: "Walkthrough di balik video AI in 24 Hours, dari ngechat Codex, nyambungin ElevenCreative MCP, cek suara dan kredit, sampai Voice Changer yang bikin suara tetap pas sama gerak bibir."
category: "Technical writer"
author:
  name: "Naufaldi Rafif S"
  avatar: "https://avatars.githubusercontent.com/naufaldi?v=4"
date: 2026-12-26
image: "/blog/cara-bikin-video-ai-dengan-codex-dan-elevenlabs/voice-changer-flavyn.webp"
---

Tanggal 22 Desember kemarin aku upload video 2 menit, [AI in 24 Hours](https://x.com/naufaldi/status/2135315514872447446). Isinya rangkuman 6 update model AI yang muncul dalam 24 jam, dari Claude Opus 5.6 dan Sonnet 5.6 sampai GPT-Ada.

Video itu dibuat pakai AI. Orkestrasi dan motion pakai GPT-6.3 Astra di Codex, suara pakai ElevenLabs, dan video host Faldi V2 pakai Muse Video 2.

Dua hari kemudian aku share [video making-of 5 menit](https://x.com/naufaldi/status/2135933956512235627). Isinya gimana aku bikin voice over, ganti suara di video, sampai revisi audio cuma dengan ngechat Codex. Tulisan ini versi tertulisnya, biar kamu bisa ikutin pelan-pelan dan balik lagi ke step yang kamu butuh.

Dua video itu juga aku kumpulin di [halaman Videos](/videos), lengkap dengan link ke post aslinya di X.

## Yang aku pakai

Ini tech stack di video itu:

- GPT-6.3 Astra di Codex buat script dan storyboard
- Muse Video 2 buat generate footage host
- JavaScript buat motion graphics
- Python buat music dan sound effects
- ElevenLabs buat VO dan Voice Changer, lewat ElevenCreative MCP
- FFmpeg buat editing dan rendering

Bagian yang paling banyak aku bahas di making-of itu bagian suara. Jadi tulisan ini fokus ke situ.

## 1. Ngechat Codex kayak ngobrol biasa

Cara aku ngechat Codex ya simpel aja. Di making-of, prompt-nya aku ketik ulang di ChatGPT biar kelihatan, isinya sama.

Waktu ngatur host, aku cuma bilang begini.

> oke nice, make host keep like podcast but different expression, camera scene, cinematography get it?

Hasilnya host tetap di setting podcast, tapi ekspresi dan angle kameranya beda. Dari depan, dari samping, baru close up.

Habis itu aku minta mulai bikin videonya.

> oke nice, lets make the video now using Muse Video and ElevenLabs, keep Faldi V2 consistent like previous video and use OpenAI design system for the motion graphics

## 2. Simpan referensi dan aturan di project

Codex tahu "Faldi V2" itu siapa karena di folder project-nya aku udah nyimpen referensi wajah, baju, sama studio. Ada tampak depan, samping, dan detail.

Cara pakainya aku tulis di skill. Skill itu instruksi yang bisa aku pakai lagi. Misalnya aturan kecil ini, pas lagi bandingin dua suara, matiin dulu musiknya.

Buat nulis naskah sama ngarahin kamera, aku juga punya skill sendiri. Salah satunya `naufaldi-writing-voice`.

## 3. Sambungin ElevenCreative ke Codex

Terus dari mana Codex tahu suara Flavyn ada di akun ElevenLabs aku? Di sini MCP masuk. Lewat koneksi ini, Codex bisa minta daftar suara langsung ke ElevenLabs.

Ini step buat nyambunginnya:

- Buka ChatGPT, masuk ke Plugins, terus cari ElevenLabs.
- Bakal ada dua hasil yang namanya mirip. ElevenLabs buat voice agents, ElevenCreative buat voice, music, image, dan video. Pilih ElevenCreative, yang ikonnya oranye.
- Klik Connect, login ke ElevenLabs, terus cek akun dan akses yang diminta.
- Di halaman plugin, cek bagian MCP Servers. Di situ ada server `elevencreative` dan skill `generate-media` yang ikut di plugin itu.

Jadi nggak perlu nyalin API key ke chat. Plugin-nya aku sambungin dari ChatGPT, terus aku pakai di Codex, karena dua-duanya pakai katalog plugin yang sama.

Di Codex CLI, aku cek dulu plugin-nya aktif atau belum.

```bash
codex plugin list --json
```

Di hasilnya, plugin `elevencreative` versi 1.0.1 muncul dengan `installed` dan `enabled` bernilai `true`.

## 4. Tes dulu, jangan langsung generate

Buka chat baru di Codex, terus ketik ini.

> Pakai ElevenCreative. Cari suara Flavyn. Jangan generate dulu.

Aku cek nama tool yang dipanggil sama hasilnya. Codex manggil `creative_list_voices`, dan suaranya ketemu, Flavyn, Indonesian Explainer. Belum ada audio yang dibikin di step ini.

![Codex memanggil creative_list_voices dan menemukan suara Flavyn tanpa membuat audio](/blog/cara-bikin-video-ai-dengan-codex-dan-elevenlabs/cari-suara-flavyn.webp)

Kalau suaranya belum muncul, cek tiga hal ini dulu:

- Akun dan workspace ElevenLabs yang kamu pakai
- Plugin ElevenCreative di menu Plugins
- Chat baru di Codex setelah plugin tersambung

## 5. Text to Speech buat bagian narasi

Di bagian yang host-nya nggak muncul, aku tinggal kasih naskahnya, terus minta Codex pakai Text to Speech dengan suara Flavyn. Contohnya kalimat narasi ini, "Dalam 24 jam terakhir aja, perkembangan AI udah sejauh ini." Di node-nya kelihatan model yang dipakai Eleven v4.

Sebelum bikin suaranya, biasanya aku tanya dulu, "Ini habis berapa kredit?"

Buat kalimat tadi, waktu aku cek lewat MCP, estimasi dua take-nya 59 kredit. Statusnya `estimate_only` dan `not_run`, jadi belum ada yang di-generate. Itu masih estimasi dan angkanya bisa berubah.

## 6. Voice Changer biar suara tetap pas sama gerak bibir

Masalahnya ada di bagian host ngomong. Bibirnya udah gerak di footage Muse Video. Gimana caranya biar suaranya tetap pas?

Caranya ada tiga step:

- Pisahin dulu audio dari klip Muse Video.
- Minta Codex pakai Voice Changer di ElevenLabs. Di flow-nya, model yang kepakai Voice Changer v1 Multilingual.
- Suaranya diganti ke Flavyn, terus dipasang lagi ke klip yang sama.

![Flow Voice Changer di ElevenCreative yang mengganti audio klip intro ke suara Flavyn](/blog/cara-bikin-video-ai-dengan-codex-dan-elevenlabs/voice-changer-flavyn.webp)

Karena yang diganti cuma suaranya, timing aslinya ikut kebawa. Coba dengerin jeda setelah kata "ternyata" di kalimat "Ternyata aku salah." Jeda itu yang aku pertahanin, makanya suaranya tetap pas sama gerak bibir.

## 7. Revisi dari project lama

Terus kalau besok mau revisi gimana? Aku tinggal minta Codex cariin flow video yang tadi.

Codex manggil `creative_list_flows` dan `creative_get_flow`, terus muncul sembilan klip studio dari AI in 24 Hours, dari intro sampai ending. Di klip intro misalnya, audio aslinya ada di kiri dan hasil Voice Changer yang barusan ada di kanan. Jadi revisi bisa lanjut dari flow yang udah ada.

![Hasil creative_get_flow berisi sembilan klip studio dan pasangan suara Flavyn-nya](/blog/cara-bikin-video-ai-dengan-codex-dan-elevenlabs/sembilan-klip-studio.webp)

## 8. Motion, musik, dan cek ulang

Buat motion aku pakai JavaScript. Musik sama efek suaranya aku bikin pakai Python. Di AI in 24 Hours, tiap angka Intelligence Index muncul, ada bunyinya.

Tapi tetap, aku cek lagi hasilnya. Waktu bikin video AI Slop, aku ngasih feedback soal jeda di adegan cangkir. Eh, malah durasi videonya yang dipotong jadi semenit. Aku balas begini.

> Loh? knapa jadi 60 detik? buakn terkait durasinya duarasi 2 menit gpp tapi make sure smua bagus, konekting dot

Maksudku, 2 menit juga nggak apa-apa. Yang penting, antaradegan nyambung. Di adegan itu, di akhir take pertama masih ada "Mas" lagi. Kalau keburu dipotong, ya nggak kedengeran.

## Coba di satu klip dulu

Di akhir making-of, aku nunjukin contoh skill `video-dengan-mcp`. Simpan di folder project kamu di `.agents/skills/video-dengan-mcp/SKILL.md`, terus panggil nama skill-nya dari Codex.

> $video-dengan-mcp Cek tiga suara bahasa Indonesia di ElevenCreative. Jangan generate dulu.

Isi skill-nya bisa kamu mulai dari aturan yang udah kepakai di atas. Referensi host, cek suara tanpa generate, tanya estimasi kredit, dan matiin musik pas bandingin suara.

Coba pakai satu klip kamu dulu, terus dengerin jedanya masih sama atau nggak. Bahkan video making-of itu juga aku bikin pakai workflow yang sama.

Ini dua video aslinya kalau mau nonton langsung:

- [AI in 24 Hours](https://x.com/naufaldi/status/2135315514872447446), hasil akhirnya
- [Making-of 5 menit](https://x.com/naufaldi/status/2135933956512235627), step by step versi video
- [Halaman Videos](/videos), dua-duanya dalam satu tempat di website ini
