/* global importScripts, firebase */
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js');

const config = Object.fromEntries(new URL(location).searchParams);

firebase.initializeApp(config);
firebase.messaging();
