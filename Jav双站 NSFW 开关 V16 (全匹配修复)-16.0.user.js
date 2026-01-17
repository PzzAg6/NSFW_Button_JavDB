// ==UserScript==
// @name         Jav双站 NSFW 开关 V16 (全匹配修复)
// @namespace    http://tampermonkey.net/
// @version      16.0
// @description  修正 JavDB 匹配规则，限定仅在特定站点运行
// @author       Keiji
// @icon         https://javdb.com/favicon-32x32.png
//
// --- 匹配规则修正 ---
// @match        *://*.javdb*.com/*
// @match        *://javdb*.com/*
// @match        *://*.jdbimg.com/*
// @match        *://*.z93j.com/*
// @match        *://*.v90f.com/*
// @match        *://*.javlibrary.com/*
// @include      /^https?:\/\/(\w*\.)?(javdb|javlibrary|z93j|v90f|jdbimg)\d*\.com.*$/
// --- 匹配规则结束 ---
//
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 1. 站点识别逻辑
    const host = window.location.hostname;
    // 识别是否属于 JavLibrary 系（决定按钮高度）
    const isJavLibStyle = host.includes('z93j') || host.includes('v90f') || host.includes('javlibrary');

    // 2. 强力隐藏 CSS
    const HIDE_CSS = `
        /* JavDB 选择器 */
        img[src*="jdbimg"], img[data-src*="jdbimg"], img[data-original*="jdbimg"],
        .item-image, .video-detail .column-video-cover, .preview-video-container,
        /* JavLibrary 系选择器 */
        img[src*="/pics/"], [style*="/pics/"], .videothumblist .video img,
        #video_jacket_img, .previewthumbs img, .item .cover
        {
            display: none !important;
            visibility: hidden !important;
        }
    `;

    const STYLE_ID = 'nsfw-filter-style';
    let isHidden = localStorage.getItem('nsfw_state_v16') !== 'on';

    // 3. 样式应用
    function applyStyle(hide) {
        let styleTag = document.getElementById(STYLE_ID);
        if (hide) {
            if (!styleTag) {
                styleTag = document.createElement('style');
                styleTag.id = STYLE_ID;
                styleTag.innerHTML = HIDE_CSS;
                (document.head || document.documentElement).appendChild(styleTag);
            }
        } else {
            if (styleTag) styleTag.remove();
        }
        updateButtonUI();
    }

    // 4. 按钮 UI
    function updateButtonUI() {
        const btn = document.getElementById('nsfw-toggle-btn');
        if (!btn) return;
        btn.innerText = isHidden ? "NSFW: OFF" : "NSFW: ON";
        btn.style.backgroundColor = isHidden ? "#ff4d4f" : "#52c41a";
    }

    function ensureButton() {
        if (document.getElementById('nsfw-toggle-btn')) return;
        if (!document.body) return;

        const btn = document.createElement('div');
        btn.id = 'nsfw-toggle-btn';

        // 按钮高度适配
        const topDist = isJavLibStyle ? '70px' : '130px';

        btn.style.cssText = `
            position: fixed !important;
            top: ${topDist} !important;
            right: 20px !important;
            z-index: 2147483647 !important;
            padding: 8px 16px !important;
            color: white !important;
            font-family: sans-serif !important;
            font-size: 13px !important;
            font-weight: bold !important;
            cursor: pointer !important;
            border-radius: 4px !important;
            border: 1px solid white !important;
            box-shadow: 0 4px 12px rgba(0,0,0,0.5) !important;
            user-select: none !important;
            line-height: 1 !important;
            display: block !important;
        `;

        btn.onclick = (e) => {
            isHidden = !isHidden;
            localStorage.setItem('nsfw_state_v16', isHidden ? 'off' : 'on');
            applyStyle(isHidden);
        };

        document.body.appendChild(btn);
        updateButtonUI();
    }

    // 5. 初始化
    applyStyle(isHidden);
    setInterval(ensureButton, 1000);
})();