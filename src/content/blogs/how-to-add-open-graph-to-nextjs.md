---
title: "How to add Open Graph to NextJS"
slug: how-to-add-open-graph-to-nextjs
description: "The Open Graph Protocol is a technology created by Facebook that allows web pages to become rich objects in social media. For example, when we share a page on T"
category: "Technical writer"
author:
  name: "Naufaldi Rafif S"
  avatar: "https://avatars.githubusercontent.com/naufaldi?v=4"
date: 2023-06-26
image: "https://images.unsplash.com/photo-1687295051794-03a70e3f8a14?crop&#x3D;entropy&amp;cs&#x3D;tinysrgb&amp;fit&#x3D;max&amp;fm&#x3D;jpg&amp;ixid&#x3D;M3wxMTc3M3wwfDF8YWxsfDN8fHx8fHwyfHwxNjg3Nzk1Mzk4fA&amp;ixlib&#x3D;rb-4.0.3&amp;q&#x3D;80&amp;w&#x3D;2000"
canonical: "https://blog.naufaldi.com/menambahkan-open-graph-pada-web-app-nextjs/"
---


## Open Graph Protocol

The Open Graph Protocol is a technology created by Facebook that allows web pages to become rich objects in social media. For example, when we share a page on Twitter or Facebook, there will be a preview

![Image](https://blog.naufaldi.com/content/images/2023/06/image.png)

Open graph is about meta tag, more improvement in SEO, and shareable in social media. Its often requirement from tim SEO for better crawl from google.

### General Minimum

Based on Open Graph Website, there are minimum for adding

*   `og:title` - The title of your object as it should appear within the graph, e.g., "The Rock".
*   `og:type` - The [type](https://ogp.me/?ref=blog.naufaldi.com#types) of your object, e.g., "video.movie". Depending on the type you specify, other properties may also be required.
*   `og:image` - An image URL which should represent your object within the graph.
*   `og:url` - The canonical URL of your object that will be used as its permanent ID in the graph, e.g., "https://www.imdb.com/title/tt0117500/".

We can add to our React Web Apps using `react-helmet` or just add to `<head>` in our NextJS :

Adding to our `head` component

```jsx
<Head>
 <title>My page title</title>
<meta property="og:title" content="The Rock" />
<meta property="og:type" content="video.movie" />
<meta property="og:url" content="https://www.imdb.com/title/tt0117500/" />
<meta property="og:image" content="https://ia.media-imdb.com/images/rock.jpg" />
</Head>
```

Also, on other hand, you can check in NextJS docs about how to implement it

> **[Metadata Files: opengraph-image and twitter-image](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image?ref=blog.naufaldi.com)**
>
> API Reference for the Open Graph Image and Twitter Image file conventions.

# Open Graph for Social Media

That just for general minimum, for google example. How about adding Open Graph to other social media like Twitter or Facebook?

## Twitter

According to the official Twitter documentation on Open Graph, we only need to add a few new meta tags to enable Twitter Cards. By adding this code to our web application, we can include it in the `head` of our NextJS apps

```javascript
<meta name="twitter:card" content="summary" />
<meta name="twitter:site" content="@nytimesbits" />
<meta name="twitter:creator" content="@nickbilton" />
<meta property="og:url" content="http://bits.blogs.nytimes.com/2011/12/08/a-twitter-for-my-sister/" />
<meta property="og:title" content="A Twitter for My Sister" />
<meta property="og:description" content="In the early days, Twitter grew so quickly that it was almost impossible to add new features because engineers spent their time trying to keep the rocket ship from stalling." />
<meta property="og:image" content="http://graphics8.nytimes.com/images/2011/12/08/technology/bits-newtwitter/bits-newtwitter-tmagArticle.jpg" />
```

## Facebook

According to the Facebook documentation, we only need to add the `og:description` meta tag to enable Open Graph. However, it is almost the same as the default Open Graph. Another thing to note is that we can also include other meta tags such as `og:video` or `og:image` to improve the properties of the content.

Adding this code to our Web Apps. We can add into our `head` in NextJS Apps.

```javascript
<meta property="og:url"                content="http://www.nytimes.com/2015/02/19/arts/international/when-great-minds-dont-think-alike.html" />
<meta property="og:type"               content="article" />
<meta property="og:title"              content="When Great Minds Don’t Think Alike" />
<meta property="og:description"        content="How much does culture influence creative thinking?" />
<meta property="og:image"              content="http://static01.nyt.com/images/2015/02/19/arts/international/19iht-btnumbers19A/19iht-btnumbers19A-facebookJumbo-v2.jpg" />
```

## Full Open Graph

here of example open graph for General, Twitter and Facebook :

```html
<!-- Primary Meta Tags -->
<title>State Management in ReactJS</title>
<meta name="title" content="State Management in ReactJS" />
<meta name="description" content="In this blog post, we explore the challenges of managing application state effectively as a frontend engineer." />

<!-- Open Graph / Facebook -->
<meta property="og:type" content="website" />
<meta property="og:url" content="https://blog.cerita-faldi.xyz/memilih-state-management/" />
<meta property="og:title" content="State Management in ReactJS" />
<meta property="og:description" content="In this blog post, we explore the challenges of managing application state effectively as a frontend engineer." />
<meta property="og:image" content="https://metatags.io/images/meta-tags.png" />

<!-- Twitter -->
<meta property="twitter:card" content="summary_large_image" />
<meta property="twitter:url" content="https://blog.cerita-faldi.xyz/memilih-state-management/" />
<meta property="twitter:title" content="State Management in ReactJS" />
<meta property="twitter:description" content="In this blog post, we explore the challenges of managing application state effectively as a frontend engineer." />
<meta property="twitter:image" content="https://metatags.io/images/meta-tags.png" />
```

# Open Graph for SEO

Open Graph is a powerful tool that can optimize your shared content, improve your web presence, ensure that your content is displayed correctly on social media platforms, and provide targeted information for specific audiences.

1.  The Open Graph Protocol optimizes your shared content and provides a better user experience. It improves the visibility of your content, makes it more engaging, and helps attract clicks.
2.  Engaging rich objects created using Open Graph can drive traffic to your website, improve page rankings in search results, increase conversions, build brand reputation and trust, earn quality backlinks, increase engagement, and earn more social media shares.
3.  Open Graph tags play a crucial role in helping social media platforms understand your content. Neglecting to use OG tags can result in a poor user experience, such as missing images or incorrect titles.
4.  OG tags can also be used for group and location targeting, allowing you to control what information displays for users in a specific area.

# Reference

> **[Open Graph: Mengambil Kendali Bagaimana Media Sosial Membagikan Halaman Web Anda](https://webdesign.tutsplus.com/id/tutorials/open-graph-take-control-of-how-social-media-shares-your-web-pages--cms-27927?ref=blog.naufaldi.com)**
>
> Louie Rootfield (Envato Tuts)
>
> Tidak ada dua markup situs web yang dibuat setara. Begitu pula, sulit bagi platform media sosial seperti Facebok untuk menemukan potongan informasi yang benar dalam konten yang akan ditampilkan...

> **[Webmasters - Sharing - Documentation - Meta for Developers](https://developers.facebook.com/docs/sharing/webmasters/?ref=blog.naufaldi.com)**

> **[Getting started with Cards](https://developer.twitter.com/en/docs/twitter-for-websites/cards/guides/getting-started?ref=blog.naufaldi.com)**
