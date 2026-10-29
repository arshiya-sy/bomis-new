# Main website (bomiskrpuram.com): GTM only on the live site

Open `index.html` (project root). Inside `<head>`, find the first two lines of the Google Tag Manager snippet:

    <!-- Google Tag Manager -->
    <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':

Replace those two lines with these five. Keep everything after them exactly as it is, including your GTM-XXXXXXX ID:

    <!-- Google Tag Manager: loads ONLY on the live site (bomiskrpuram.com / www.bomiskrpuram.com),
         never on localhost, Vercel preview links or test domains. Meta Pixel runs inside this container. -->
    <script>(function(w,d,s,l,i){w[l]=w[l]||[];
    if(['bomiskrpuram.com','www.bomiskrpuram.com'].indexOf(w.location.hostname)===-1)return;
    w[l].push({'gtm.start':

The finished block looks like this (your container ID may be different):

    <!-- Google Tag Manager: loads ONLY on the live site (bomiskrpuram.com / www.bomiskrpuram.com),
         never on localhost, Vercel preview links or test domains. Meta Pixel runs inside this container. -->
    <script>(function(w,d,s,l,i){w[l]=w[l]||[];
    if(['bomiskrpuram.com','www.bomiskrpuram.com'].indexOf(w.location.hostname)===-1)return;
    w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','GTM-NGS8F6GC');</script>
    <!-- End Google Tag Manager -->

Leave the `<noscript>` part after `<body>` as it is.
