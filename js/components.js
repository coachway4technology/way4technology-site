/* ==========================================================================
   Way4Technology — reusable components (header, footer, WhatsApp, lightbox)
   Injected into <div id="site-header"> and <div id="site-footer"> on every page.
   Edit contact details / links in ONE place: the SITE object below.
   ========================================================================== */
(function () {
  'use strict';

  var SITE = {
    name: 'Way4Technology',
    phoneDisplay: '78453 15923',
    phoneTel: '+917845315923',
    whatsapp: '917845315923', // country code + number, no "+" or spaces
    email: 'way4technology@gmail.com',
    address: 'No.1 Ambikai Nagar, Bharathi Nagar Extension, Airport, Trichy',
    instagram: 'https://www.instagram.com/_way4technology/?igsh=MmJzenJ4bGNyczVq',
    facebook: 'https://www.facebook.com/people/Way4Technology/61560789028009/',
    certificates: 'https://coachway4technology.github.io/way4technology_certificates_validation/',
    defaultMsg: "Hi Way4Technology, I'm interested in your Robotics and Coding courses."
  };
  window.W4_SITE = SITE;

  function waLink(msg) {
    return 'https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent(msg || SITE.defaultMsg);
  }
  window.W4_waLink = waLink;

  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page === '') page = 'index.html';
  function cur(file) { return page === file ? ' aria-current="page"' : ''; }

  var headerHTML =
    '<a class="skip-link" href="#main">Skip to content</a>' +
    '<header class="site-header" id="siteHeader"><nav class="nav" aria-label="Main navigation">' +
    '<a class="brand" href="index.html" aria-label="Way4Technology home"><img src="images/logo/logo.png" alt="Way4Technology logo" width="140" height="44"></a>' +
    '<button class="hamburger" id="hamburger" aria-label="Open menu" aria-expanded="false" aria-controls="navLinks"><span></span><span></span><span></span></button>' +
    '<ul class="nav-links" id="navLinks">' +
    '<li style="--i:0"><a class="nav-link" href="index.html"' + cur('index.html') + '>Home</a></li>' +
    '<li style="--i:1"><a class="nav-link" href="about.html"' + cur('about.html') + '>About</a></li>' +
    '<li style="--i:2" class="has-drop"><button class="nav-link" aria-haspopup="true" aria-expanded="false">Courses <i class="fa-solid fa-chevron-down chev"></i></button>' +
    '<div class="dropdown">' +
    '<a href="courses.html"><i class="fa-solid fa-layer-group"></i> All Courses</a>' +
    '<a href="courses.html#robotics"><i class="fa-solid fa-robot"></i> Robotics &amp; Electronics</a>' +
    '<a href="courses.html#coding"><i class="fa-solid fa-code"></i> Coding &amp; AI</a>' +
    '<a href="courses.html#digital"><i class="fa-solid fa-palette"></i> Digital &amp; Design</a>' +
    '<a href="' + SITE.certificates + '" target="_blank" rel="noopener"><i class="fa-solid fa-certificate"></i> Certificate Verification</a>' +
    '</div></li>' +
    '<li style="--i:3" class="has-drop"><button class="nav-link" aria-haspopup="true" aria-expanded="false">Programs <i class="fa-solid fa-chevron-down chev"></i></button>' +
    '<div class="dropdown">' +
    '<a href="school-programs.html"><i class="fa-solid fa-school"></i> School Programs</a>' +
    '<a href="afterschool.html"><i class="fa-solid fa-house-laptop"></i> Afterschool &amp; Home Coaching</a>' +
    '</div></li>' +
    '<li style="--i:4"><a class="nav-link" href="projects.html"' + cur('projects.html') + '>Projects</a></li>' +
    '<li style="--i:5"><a class="nav-link" href="gallery.html"' + cur('gallery.html') + '>Gallery</a></li>' +
    '<li style="--i:6" class="nav-cta"><a class="btn btn-primary btn-sm magnetic" href="contact.html">Contact Us <i class="fa-solid fa-arrow-right"></i></a></li>' +
    '</ul></nav></header><div class="nav-backdrop" id="navBackdrop"></div>';

  var footerHTML =
    '<footer class="site-footer"><div class="container">' +
    '<div class="footer-grid">' +
    '<div><a class="brand" href="index.html"><img src="images/logo/logo.png" alt="Way4Technology logo" width="140" height="44" loading="lazy"></a>' +
    '<p>We believe in empowering individuals of all ages with the skills necessary to thrive in a technology-driven world.</p>' +
    '<div class="social">' +
    '<a href="' + SITE.instagram + '" target="_blank" rel="noopener" aria-label="Way4Technology on Instagram"><i class="fa-brands fa-instagram"></i></a>' +
    '<a href="' + SITE.facebook + '" target="_blank" rel="noopener" aria-label="Way4Technology on Facebook"><i class="fa-brands fa-facebook-f"></i></a>' +
    '<a href="' + waLink() + '" target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>' +
    '</div></div>' +
    '<div><h4>Quick Links</h4><ul>' +
    '<li><a href="index.html">Home</a></li><li><a href="about.html">About Us</a></li><li><a href="courses.html">Our Courses</a></li>' +
    '<li><a href="projects.html">Student Projects</a></li><li><a href="gallery.html">Gallery</a></li><li><a href="contact.html">Contact Us</a></li></ul></div>' +
    '<div><h4>Programs</h4><ul>' +
    '<li><a href="school-programs.html">School Programs</a></li><li><a href="afterschool.html">Afterschool Programs</a></li>' +
    '<li><a href="afterschool.html#home-coaching">Home Coaching</a></li>' +
    '<li><a href="' + SITE.certificates + '" target="_blank" rel="noopener">Certificate Verification</a></li></ul></div>' +
    '<div><h4>Contact</h4><ul class="footer-contact">' +
    '<li><i class="fa-solid fa-location-dot"></i><span>' + SITE.address + '</span></li>' +
    '<li><i class="fa-solid fa-phone"></i><a href="tel:' + SITE.phoneTel + '">' + SITE.phoneDisplay + '</a></li>' +
    '<li><i class="fa-solid fa-envelope"></i><a href="mailto:' + SITE.email + '">' + SITE.email + '</a></li></ul></div>' +
    '</div>' +
    '<div class="footer-bottom"><span>&copy; ' + new Date().getFullYear() + ' Way4Technology. All rights reserved.</span><span>Robotics, Coding &amp; AI Education &middot; Trichy, Tamil Nadu</span></div>' +
    '</div></footer>';

  var extrasHTML =
    '<a class="wa-float" id="waFloat" href="#" target="_blank" rel="noopener" aria-label="Chat with Way4Technology on WhatsApp"><i class="fa-brands fa-whatsapp"></i><span>Chat on WhatsApp</span></a>' +
    '<button class="to-top" id="toTop" aria-label="Back to top"><i class="fa-solid fa-arrow-up"></i></button>' +
    '<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Image preview">' +
    '<button class="lb-btn lb-close" aria-label="Close preview"><i class="fa-solid fa-xmark"></i></button>' +
    '<button class="lb-btn lb-prev" aria-label="Previous image"><i class="fa-solid fa-chevron-left"></i></button>' +
    '<button class="lb-btn lb-next" aria-label="Next image"><i class="fa-solid fa-chevron-right"></i></button>' +
    '<figure><img alt="" src=""><figcaption></figcaption></figure></div>' +
    '<div class="page-fade" id="pageFade" aria-hidden="true"></div>';

  var h = document.getElementById('site-header');
  var f = document.getElementById('site-footer');
  if (h) h.innerHTML = headerHTML;
  if (f) f.innerHTML = footerHTML;
  var extras = document.createElement('div');
  extras.innerHTML = extrasHTML;
  while (extras.firstChild) document.body.appendChild(extras.firstChild);

  // Floating WhatsApp button — message can be customised per page with <body data-wa-msg="...">
  var pageMsg = document.body.getAttribute('data-wa-msg') || SITE.defaultMsg;
  document.getElementById('waFloat').href = waLink(pageMsg);
  // Any element with data-wa-msg becomes a prefilled WhatsApp link
  document.querySelectorAll('a[data-wa-msg]').forEach(function (a) { a.href = waLink(a.getAttribute('data-wa-msg')); a.target = '_blank'; a.rel = 'noopener'; });

  document.dispatchEvent(new Event('w4:components-ready'));
})();
