---
title: "Snippet Membuat Gradient Underline"
slug: snippet-membuat-gradient-underline
language: id
description: "Beberapa hari kemarin, saya mendapatkan tugas untuk membuat sebuah warna gradient dari project. Project tersebut ternyata memerlukan underline namun warnanya ha"
category: "Technical writer"
author:
  name: "Naufaldi Rafif S"
  avatar: "https://avatars.githubusercontent.com/naufaldi?v=4"
date: 2021-06-22
image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?crop&#x3D;entropy&amp;cs&#x3D;tinysrgb&amp;fit&#x3D;max&amp;fm&#x3D;jpg&amp;ixid&#x3D;MnwxMTc3M3wxfDF8YWxsfDF8fHx8fHwyfHwxNjI0MzU1MTcy&amp;ixlib&#x3D;rb-1.2.1&amp;q&#x3D;80&amp;w&#x3D;2000"
canonical: "https://blog.naufaldi.com/membuat-gradient-underline/"
---


## Masalah

Beberapa hari kemarin, saya mendapatkan tugas untuk membuat sebuah warna gradient dari project. Project tersebut ternyata memerlukan underline namun warnanya haruslah gradient. Bukan _single color._ Sebenarnya, saya sendiri baru pertama kali ini juga mendapatkan pengalaman dalam membuat underline pada text untuk menjadikannya gradient.

Sayangnya, kita tidak bisa secara langsung untuk membuat sebuah gradient pada property css `text-decoloration-color` karena tidak mendukung untuk membuat sebuah gradient warna pada property tersebut. Sehingga kita harus menggunakan jalan lain untuk bisa archievment untuk membuat gradient. Hasil jadinya kurang lebih nanti seperti ini :

### Codepen Underline Gradient

## Solusi

Prinsipnya adalah kita membuat sebuah background dengan menggunakan `pseudo-element` dengan menggunakan `::after` lalu memberikannya `position:absolute` . Agar posisinya lebih tepat, kita memberikan `position:relative` pada element parent atau element yang akan kita berikan underline gradient.

Jangan lupa memberikan property `content` dan `width` untuk lebar `background` sesuai dengan parentnya. Karena kita memberikan `background` berupa `linier-gradient` sebagai lokasi gradient color kita.

Kodenya bisa teman-teman dapatkan di tautan codepen diatas. Semoga membantu!

> [Gradient Underlines](https://css-tricks.com/snippets/css/gradient-underlines/?ref=blog.naufaldi.com)
