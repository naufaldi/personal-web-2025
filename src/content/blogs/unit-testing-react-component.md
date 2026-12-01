---
title: "Unit Testing React Component"
slug: unit-testing-react-component
language: id
description: "Mengutip salah satu research, bahwasannya dengan melakukan unit testing, kita akan bisa [mengurangi bug setidaknya 40% -80%.](https://www.researchgate.net/publi"
category: "Technical writer"
author:
  name: "Naufaldi Rafif S"
  avatar: "https://avatars.githubusercontent.com/naufaldi?v=4"
date: 2022-07-01
image: "https://images.unsplash.com/photo-1516321497487-e288fb19713f?crop&#x3D;entropy&amp;cs&#x3D;tinysrgb&amp;fit&#x3D;max&amp;fm&#x3D;jpg&amp;ixid&#x3D;MnwxMTc3M3wwfDF8c2VhcmNofDV8fHVzZXIlMjB0ZXN0fGVufDB8fHx8MTY1NjY4MzUyMA&amp;ixlib&#x3D;rb-1.2.1&amp;q&#x3D;80&amp;w&#x3D;2000"
canonical: "https://blog.naufaldi.com/unit-testing-react-component/"
---


Mengutip salah satu research, bahwasannya dengan melakukan unit testing, kita akan bisa [mengurangi bug setidaknya 40% -80%.](https://www.researchgate.net/publication/3249271_Guest_Editors'_Introduction_TDD--The_Art_of_Fearless_Programming?ref=blog.naufaldi.com) Kent C. Dodds sendiri pernah bilang dalam Tweetnya bahwa :

> The more your tests resemble the way your software is used, the more confidence they can give you.
> 
> — Kent C. Dodds 💿 (@kentcdodds) [March 23, 2018](https://twitter.com/kentcdodds/status/977018512689455106?ref_src=twsrc%5Etfw&ref=blog.naufaldi.com)

Artinya, dengan kita melakukan testing pada component kita. Kita bisa merasa percaya diri bahwa component yang kita buat, apps yang kita buat tidak akan menimbulkan bug / permasalahan dikemudian hari.

Kent C. Dodds juga pernah bilang dalam blognya, [How to know what to test](https://kentcdodds.com/blog/how-to-know-what-to-test?ref=blog.naufaldi.com) :

> **Think less about the code you are testing and more about the use cases that code supports.**

> The more your tests resemble the way your software is used, the more confidence they can give you.
> 
> — Kent C. Dodds 💿 (@kentcdodds) [March 23, 2018](https://twitter.com/kentcdodds/status/977018512689455106?ref_src=twsrc%5Etfw&ref=blog.naufaldi.com)

Testing yang dihasilkan atau yang akan kita bangun, haruslah merepresentasikan apa yang dilakukan oleh user terhadap komponen kita dan apa saja yang bisa komponen kita lakukan.

## Studi Kasus Melakukan Test

Kalau kita melihat dari [Chakra UI Test Component](https://github.com/chakra-ui/chakra-ui/blob/main/packages/button/tests/button.test.tsx?ref=blog.naufaldi.com), dimana Testing yang dilakukan berfokus kepada behaviour komponen dan ARIA sangat wajar karena Chakra berfokus kepada ARIA dan setiap komponen memiliki props yang cukup banyak sehingga perlu melakukan testing terhadap setiap props.

Kalau kita membicarakan [React Boostrap Test Case](https://github.com/react-bootstrap/react-bootstrap/blob/bs4-dev/test/ButtonSpec.js?ref=blog.naufaldi.com) berfokus kepada UI Class. Maka sangat wajar pula, karena React Boostrap memiliki banyak variant UI Class pada komponennya.

Sehingga dapat kita simpulkan bahwasannya scenario test yang akan kita bangun berdasarkan "Interaksi user kepada component kita"

Apabila component tersebut digunakan untuk user input, memasukkan data maka test case kita haruslah lebih banyak berfokus kepada user event, dimana kita mencoba menuliskan scenario dimana user memasukan berbagai jenis data (string, number, date etc) pada component input kita.

Kalau component kita digunakan sebagai dump component, maka kita membuat scenario dimana komponen kita memiliki variant UI / mampu menampilkan props sesuai dengan context.

## Testing pada React

Saat melakukan test pada React, kita bisa menimbang beberapa hal yaitu

*   Interaksi user
*   Perubahan  _component props_
*   Perubahan _Context_
*   Perubahan _Subscribtion_ (Perubahan _Router_, _Redux Store_, dst)

Lalu, kita bisa menuliskan screnario possibility setiap component yang bisa terjadi. Misalkan untuk sebuah Button,

1.  Button disabled apabila mendapatkan props isDisabled
2.  Button memiliki class 'bg-blue-500'  apabila mendapatkan props variant primary
3.  Button memberikan callback apabila user melakukan click pada button
4.  Button bernama simpan apabila diberikan context simpan pada props name

Lalu, kita bisa berpindah untuk testing pada Pages yang lain apabila semua component, single component sudah ditest. Namun, ada yang bilang bahwa ini sudah termasuk integration test. Saat kita mencoba untuk melakukan testing yang berkaitan dengan satu component dengan component lain. Misalkan saja melakukan test pada halaman Form Login, maka kita memastikan bahwa form input username, password dan button login mampu untuk melaksanakan tugasnya.

Kurang lebih scenario / possibilitynya seperti

1.  Button disabled apabila form input username dan password belum terisi
2.  Form input menampilkan error apabila username tidak terdaftar
3.  Form input menampilkan error apabila password salah
4.  Form input menampilkan error apabila jumlah karakter password kurang
5.  Button enabled apabila form input username dan password sudah terisi
6.  Button berganti warna apabila enabled
7.  Form input berganti warna apabila terdapat props error
8.  dst

Karena saya belum mempelajari Integration Test lebih lanjut, dan End-to-end test, maka saya belum bisa memberikan screnario lain dan tahapan testing lainnya.

# Kesimpulan

Apa yang ingin saya sampaikan pada tulisan ini itu, sebenarnya

1.  Testing itu penting
2.  Penting untuk bisa meminimalisir bug
3.  Semaksimal mungkin mengcover scenario berdasarkan behaviour user terhadap apps kita

Kalau ditanya kenapa tidak end-to-end test, menurut Kent C. Dodds :

![Image](https://blog.naufaldi.com/content/images/2022/06/image.png)

Unit Test lebih murah dan cepat, End-to-end lebih mahal dan lambat(proses test lama).

## Reference

> **[Write tests. Not too many. Mostly integration.](https://kentcdodds.com/blog/write-tests?ref=blog.naufaldi.com)**
>
> Kent C. Dodds
>
> \[Guillermo Rauch\](https://twitter.com/rauchg) \[tweeted\](https://twitter.com/rauchg/status/807626710350839808) this a while back. Let’s take a dive into what it means.

> **[How to write unit tests](https://how-to.dev/how-to-write-unit-tests?ref=blog.naufaldi.com)**
>
> Marcin Wosinek (How to dev)
>
> As a beginner programmer, you often hear advice to test your code. It’s good advice—let’s look at how you can start doing it!What are unit testsTests are a way to explicitly set expectations about code. You establish them to allow the machine to ch...

> **[The Testing Trophy and Testing Classifications](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications?ref=blog.naufaldi.com)**
>
> How to interpret the testing trophy for optimal clarity

> **[How to know what to test](https://kentcdodds.com/blog/how-to-know-what-to-test?ref=blog.naufaldi.com)**
>
> Practical advice to help you determine what to test.

> **[Unit Testing React Components](https://medium.com/javascript-scene/unit-testing-react-components-aeda9a44aae2?ref=blog.naufaldi.com)**
>
> Eric Elliott (JavaScript Scene)
>
> Unit testing is a great discipline which can lead to 40%-80% reductions in bug density. Unit testing also has several other important benefits: But some things are easier to unit test than others…

> **[Avoid the Test User](https://kentcdodds.com/blog/avoid-the-test-user?ref=blog.naufaldi.com)**
>
> How your UI code has only two users, but the wrong tests can add a third

> **[Static vs Unit vs Integration vs E2E Testing for Frontend Apps](https://kentcdodds.com/blog/static-vs-unit-vs-integration-vs-e2e-tests?ref=blog.naufaldi.com)**
>
> What these mean, why they matter, and why they don’t
