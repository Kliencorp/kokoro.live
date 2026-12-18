/* 코코로 스토어 링크 — kokoro.live 모든 페이지가 같이 쓴다.
 *  - 아이폰: 나라 없는 App Store 주소 → App Store 앱이 계정 나라 스토어로 연다(12/2 확인).
 *  - PC·안드로이드에서 여는 App Store 주소는 나라 없는 주소가 미국 스토어(404)라 언어로 jp/kr을 붙인다.
 *  - ?c=story 처럼 붙이면 스토어 통계에서 경로별로 나뉜다(영문·숫자·_·-만, 40자까지).
 */
(function (w) {
  'use strict';
  var APP_ID = '6762546897';
  var PKG = 'ai.klien.kokoroapp';
  // App Store Connect > 앱 분석 > 캠페인 링크의 pt 값. 비어 있으면 캠페인 표시 없이 그냥 이동.
  var APPLE_PT = '122529142'; // 12/6 App Store Connect 캠페인 링크에서 받음(공개 값, 모든 캠페인 공통)

  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);

  function campaign(fallback) {
    var c = new URLSearchParams(location.search).get('c') || fallback;
    return c.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40) || fallback;
  }

  function iosUrl(c, lang) {
    var ct = APPLE_PT ? '?pt=' + encodeURIComponent(APPLE_PT) + '&ct=' + c + '&mt=8' : '';
    return 'https://apps.apple.com/' + (isIOS ? '' : (lang === 'ja' ? 'jp/' : 'kr/')) + 'app/id' + APP_ID + ct;
  }

  function playUrl(c) {
    return 'https://play.google.com/store/apps/details?id=' + PKG + '&referrer=' +
      encodeURIComponent('utm_source=kokoro_live&utm_medium=link&utm_campaign=' + c);
  }

  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  // 소개 페이지: [data-download] 버튼 — 폰이면 그 폰의 스토어로, PC면 QR 창(#get).
  // page: 주소에 ?c= 가 없을 때 쓰는 캠페인 이름(안심 페이지 'safety', 질문 페이지 'faq'). 없으면 'web'.
  function bindLanding(lang, page) {
    var c = campaign(page || 'web');
    var ios = iosUrl(c, lang);
    var play = playUrl(c);
    var dlg = document.getElementById('get');

    each('[data-store="ios"]', function (a) { a.href = ios; });
    each('[data-store="android"]', function (a) { a.href = play; });

    function openQr() {
      if (dlg && typeof dlg.showModal === 'function') {
        if (!dlg.open) dlg.showModal();
      } else {
        location.href = '/app?c=' + c;
      }
    }

    each('[data-download]', function (a) {
      if (isIOS || isAndroid) {
        a.href = isIOS ? ios : play;
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); openQr(); });
      }
    });

    if (dlg) {
      each('[data-close]', function (b) { b.addEventListener('click', function () { dlg.close(); }); });
      // 바깥(어두운 곳)을 누르면 닫기 — 안쪽 내용은 .sheet 안에 있다
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    }

    // kokoro.live/#get — PC에서 열면 QR 창을 바로 띄운다(링크 페이지가 PC를 여기로 보낸다)
    if (!isIOS && !isAndroid && location.hash === '#get') openQr();
  }

  w.Kokoro = {
    isIOS: isIOS,
    isAndroid: isAndroid,
    campaign: campaign,
    iosUrl: iosUrl,
    playUrl: playUrl,
    bindLanding: bindLanding
  };
})(window);
