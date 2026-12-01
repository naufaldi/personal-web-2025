---
title: "Tools untuk Membuat Dokumentasi"
slug: tools-untuk-membuat-dokumentasi
language: id
description: "Dokumentasi sering kali terlupakan saat proses pengembangan perangkat lunak, padahal dokumentasi berperan penting dalam penjelasan sebuah project, bagaimana car"
category: "Technical writer"
author:
  name: "Naufaldi Rafif S"
  avatar: "https://avatars.githubusercontent.com/naufaldi?v=4"
date: 2022-04-07
image: "https://images.unsplash.com/photo-1562564055-71e051d33c19?crop&#x3D;entropy&amp;cs&#x3D;tinysrgb&amp;fit&#x3D;max&amp;fm&#x3D;jpg&amp;ixid&#x3D;MnwxMTc3M3wwfDF8c2VhcmNofDN8fGRvY3VtZW50fGVufDB8fHx8MTY0OTM1NjUzMg&amp;ixlib&#x3D;rb-1.2.1&amp;q&#x3D;80&amp;w&#x3D;2000"
canonical: "https://blog.naufaldi.com/tools-membuat-dokumentasi/"
---


Dokumentasi sering kali terlupakan saat proses pengembangan perangkat lunak, padahal dokumentasi berperan penting dalam penjelasan sebuah project, bagaimana cara kita bekerja dengan apps tersebut, proses pemasangan perangkat lunak tersebut hingga memudahkan kita dalam mengurangi "pain" pada saat onboarding tim baru.

Dokumentasi pun, ada beragam jenisnya. Ada yang hanya digunakan untuk memberitahu informasi mengenai

*   Step by step install
*   Alur Kerja Software tersebut
*   Coding Styleguide
*   dst

Karena itulah ada banyak sekali jenis jenis cara untuk bisa membuat dokumentasi, tergantung tujuan dari dokumentasi tersebut dan siapa yang membacanya.

## Readme

Sesimple Readme di Github, teman-teman bisa menggunakan [https://readme.so/](https://readme.so/?ref=blog.naufaldi.com) untuk memudahkan dalam membuat Readme. Readme disini bisa digunakan untuk memberikan informasi yang ringan mengenai sebuah project misalnya untuk

*   Step by Step pemasangan software di local machine
*   Tech Stack yang digunakan
*   Folder Structure
*   FAQ
*   Usage
*   dst

Mayoritas digunakan pada project project open source di Github. Beberapa contoh Readme.md yang cukup bagus seperti :

> **[ohmyzsh/README.md at master · ohmyzsh/ohmyzsh](https://github.com/ohmyzsh/ohmyzsh/blob/master/README.md?ref=blog.naufaldi.com)**
>
> ohmyzsh (GitHub)
>
> 🙃 A delightful community-driven (with 2,000+ contributors) framework for managing your zsh configuration. Includes 300+ optional plugins (rails, git, macOS, hub, docker, homebrew, node, php, pyth...

> **[twin.macro/README.md at master · ben-rogerson/twin.macro](https://github.com/ben-rogerson/twin.macro/blob/master/README.md?ref=blog.naufaldi.com)**
>
> ben-rogerson (GitHub)
>
> 🦹‍♂️ Twin blends the magic of Tailwind with the flexibility of css-in-js (emotion, styled-components, stitches and goober) at build time. - twin.macro/README.md at master · ben-rogerson/twin.macro

## Storybook

> **[Storybook: UI component explorer for frontend developers](https://storybook.js.org/?ref=blog.naufaldi.com)**
>
> Brad Frost, Author of Atomic Design (Storybook)
>
> Storybook is an open source tool for building UI components and pages in isolation. It streamlines UI development, testing, and documentation.

Storybook adalah tools untuk membuat dokumentasi terkait dengan UI Component, misalnya ketika kita akan membuat sebuah

*   Design System
*   UI Kit

Selain bisa digunakan untuk membuat dokumentasi UI, kita bisa menggunakan Storybook untuk melakukan testing component UI, misalnya untuk test props dari variants component UI bekerja. Beberapa contoh penggunakan Storybook :

> **[Webpack App](https://react-data-table-component.netlify.app/?ref=blog.naufaldi.com)**

> **[Storybook](https://govuk-react.github.io/govuk-react/?path=%2Fstory%2Fwelcome--page&ref=blog.naufaldi.com)**

## Docusaurus

> **[Build optimized websites quickly, focus on your content | Docusaurus](https://docusaurus.io/?ref=blog.naufaldi.com)**
>
> An optimized site generator in React. Docusaurus helps you to move fast and write content. Build documentation websites, blogs, marketing pages, and more.

Docusaurus adalah sebuah Site Generator dengan menggunakan ReactJS yang berfokus pada dokumentasi, sehingga saat kita menggunakan kita bisa langsung fokus pada penulisan dokumentasi produk kita. Tidak perlu mengurus Styling (kecuali bila ingin disesuaikan dengan brand perusahaan).

Ini sangat cocok bila kita gunakan untuk

*   Step by Step Install
*   Dokumentasi terkait penggunaan Apps / Library
*   Referensi API
*   dst

Docusaurus menggunakan MDX, sehingga memudahkan kita dalam melakukan format tulisan yang akan dibuat, support code highlight, component interaction.

Beberapa contoh yang menggunakan Docusaurus :

> **[Dyte Docs](https://docs.dyte.io/react/installation?ref=blog.naufaldi.com)**
>
> Real-time audio & video SDKs, ready to launch 🚀

> **[Animations | Ionic Documentation](https://ionicframework.com/docs/utilities/animations?ref=blog.naufaldi.com)**
>
> Animations: Web Animations API to Build and Run on Ionic Apps

## Notion

[https://www.notion.so/](https://www.notion.so/?ref=blog.naufaldi.com)

Notion adalah salah satu project management untuk menuliskan catatan catatan penting dalam sebuah ruang kerja. Alasan inilah yang membuat banyak perusahaan menggunakannya sebagai tempat untuk membuat dokumentasi di Notion yang batasannya tidak hanya pada template-template yang dimiliki Notion, namun juga komunitasnya.

Notion juga memberikan kemudahan dengan integrasi dengan Third Party yaitu

*   Google Docs
*   Figma
*   Slack
*   Jira
*   Typeform
*   dst

Selain itu, munculnya Notion API membuat kita bisa membuat Web berbasis Notion, misalnya Blog, dan Personal Site.

Beberapa contoh Wiki Engineering di Notion :

[https://www.notion.so/templates/engineering-wiki](https://www.notion.so/templates/engineering-wiki?ref=blog.naufaldi.com)

> **[Notion – The all-in-one workspace for your notes, tasks, wikis, and databases.](https://www.notion.so/API-Documentation-e4a7746e6a3f45dbb58ea6b45b8f9744?ref=blog.naufaldi.com)**
>
> A new tool that blends your everyday work apps into one. It’s the all-in-one workspace for you and your team

> **[Documentation Made Easy](https://air.inc/blog/documentation-for-dummies-notion-templates-for-early-stage-startups?ref=blog.naufaldi.com)**
>
> Imitation is the sincerest form of flattery. 65+ Notion docs for early stage startups.

## Custom

Kurang merasa cocok dengan tools dokumentasi yang saya sebutkan diatas? Mungkin bisa dengan membuat sendiri dokumentasinya dengan menggunakan Framework JS untuk membuat SSG (Static Site Generator).

### Nextra

> **[GitHub - shuding/nextra: The Next.js Static Site Generator](https://github.com/shuding/nextra?ref=blog.naufaldi.com)**
>
> shuding (GitHub)
>
> The Next.js Static Site Generator. Contribute to shuding/nextra development by creating an account on GitHub.

Menggunakan NextJS untuk membuat SSG, Nextra merupakan salah satu lib yang bisa kita gunakan karena menggunakan Tech Stack

*   Typescript
*   NextJS
*   TailwindCSS

Menggunakan teknologi populer, akan memudahkan kita dalam mengcustom dokumentasi yang akan kita gunakan. Sayangnya, Nextra masih belum tahap rilis, atau masih beta. Sehingga bisa jadi banyak perubahan pada API-nya. Namun, Nextra sudah digunakan untuk membuat dokumentasi SWR.

> **[Getting Started – SWR](https://swr.vercel.app/docs/getting-started?ref=blog.naufaldi.com)**
>
> SWR is a React Hooks library for data fetching. SWR first returns the data from cache (stale), then sends the fetch request (revalidate), and finally comes with the up-to-date data again.

### Gatsby Docs Theme

Gatsby merupakan salah satu framework ReactJS yang berfokus pada SSG. Karena itu kita bisa membuat dokumentasi dengan integrasi Markdown, merubah styling sesuai dengan yang kita inginkan. Bahkan sudah banyak sekali template / Gatsby Theme untuk membuat dokumentasi :

> **[List of 6 curated Gatsby Themes for Documentaion site](https://gatsbytemplates.io/gatsby-documentation-themes/?ref=blog.naufaldi.com)**
>
> Informative and easy to use documentation themes for your project. Most of them created by well-known companies and feature-rich

* * *

Penggunaan tools tentu harus menyesuaikan dengan siapa pembaca dokumentasi, siapa yang bertugas menulis dokumentasi dan apa saja yang ada didokumentasi tersebut. Ini membuat orang menjadi lebih mudah untuk membaca dokumentasi tersebut, tujuan dokumentasi kan untuk memudahkan orang menggunakan apps, kalau dokumentasi tersebut susah untuk dibaca, bagaimana orang mau menggunakan dokumentasi tersebut?

## 👀 Referensi :

> **[Documentation in Software Development ► README, Flowchart, Coding style guides](https://maddevs.io/customer-university/importance-of-documentation/?ref=blog.naufaldi.com)**
>
> Emir Sabyrkulov Software Delivery Manager Oct 20, 2021 (Mad Devs Group LTD)
>
> In software development we create different types of documentation. Let’s tell more about the project documentation types.
