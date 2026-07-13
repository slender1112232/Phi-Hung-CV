document.addEventListener('DOMContentLoaded', () => {

    // Scroll Progress - handled via CSS scroll-driven animation on .scroll-progress
    // (animation-timeline: scroll() in style.css)

    
    // --- Navbar Scroll Effect via IntersectionObserver ---
    const navbar = document.querySelector('.navbar');
    const heroSentinel = document.getElementById('hero');
    if (navbar && heroSentinel) {
        const navObserver = new IntersectionObserver(
            ([entry]) => navbar.classList.toggle('scrolled', !entry.isIntersecting),
            { threshold: 0, rootMargin: '-60px 0px 0px 0px' }
        );
        navObserver.observe(heroSentinel);
    }

    // --- Mobile Menu Toggle (Basic) ---
    // If you want a full mobile menu, you'd add a dropdown. Here we just setup the button.
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    mobileMenuBtn.addEventListener('click', () => {
        // Simple toggle for demonstration. Real app might use a nice slide-out menu.
        if (navLinks.style.display === 'flex') {
            navLinks.style.display = 'none';
        } else {
            navLinks.style.display = 'flex';
            navLinks.style.flexDirection = 'column';
            navLinks.style.position = 'absolute';
            navLinks.style.top = '100%';
            navLinks.style.left = '0';
            navLinks.style.width = '100%';
            navLinks.style.background = 'rgba(15, 23, 42, 0.95)';
            navLinks.style.backdropFilter = 'blur(10px)';
            navLinks.style.padding = '2rem';
            navLinks.style.borderBottom = '1px solid var(--border-glass)';
        }
    });

    // Reset inline styles on resize
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            navLinks.style.display = '';
            navLinks.style.flexDirection = '';
            navLinks.style.position = '';
            navLinks.style.top = '';
            navLinks.style.left = '';
            navLinks.style.width = '';
            navLinks.style.background = '';
            navLinks.style.padding = '';
        } else {
            navLinks.style.display = 'none';
        }
    });


    // --- Smooth Scrolling for Navigation Links ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            // Close mobile menu if open
            if (window.innerWidth <= 768) {
                navLinks.style.display = 'none';
            }

            const targetId = this.getAttribute('href');
            
            if(targetId === '#' || targetId === '#top') {
                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });
                return;
            }
            
            const targetElement = document.querySelector(targetId);
            
            if(targetElement) {
                // Account for fixed header
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          
                window.scrollTo({
                     top: offsetPosition,
                     behavior: "smooth"
                });
            }
        });
    });

    // --- Intersection Observer for Scroll Animations ---
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.05
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                // Optional: unobserve after showing once
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe all elements with the .hidden class
    const hiddenElements = document.querySelectorAll('.hidden');
    hiddenElements.forEach((el) => observer.observe(el));

    // Active link highlighting via IntersectionObserver
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-links a');

    const activeSectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navItems.forEach(a => {
                    a.classList.remove('active');
                    if (a.getAttribute('href') === `#${id}`) {
                        a.classList.add('active');
                    }
                });
            }
        });
    }, { threshold: 0.3, rootMargin: '-80px 0px 0px 0px' });

    sections.forEach(section => activeSectionObserver.observe(section));

    // --- Piped Video Logic (Tech from Soundscape) ---
    const PIPED_API_INSTANCES = [
        'https://api.piped.private.coffee',
        'https://pipedapi.kavin.rocks',
        'https://pipedapi.tokhmi.xyz',
        'https://pipedapi.moomoo.me',
        'https://piped-api.garudalinux.org',
        'https://pipedapi.recloudstream.com'
    ];

    async function fetchVideoStream(videoId) {
        const shuffledInstances = [...PIPED_API_INSTANCES].sort(() => Math.random() - 0.5);

        for (const pipedUrl of shuffledInstances) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 5000);
                const res = await fetch(`${pipedUrl}/streams/${videoId}`, { signal: controller.signal });
                clearTimeout(timeoutId);

                if (!res.ok) continue;
                const data = await res.json();
                const streams = data.videoStreams || [];
                
                let bestStream = streams.find(s => s.quality === '720p' && s.format === 'MPEG_4' && !s.videoOnly)
                              || streams.find(s => s.quality === '480p' && s.format === 'MPEG_4' && !s.videoOnly)
                              || streams.find(s => s.format === 'MPEG_4' && !s.videoOnly)
                              || streams[0];

                if (bestStream && bestStream.url) {
                    return bestStream.url;
                }
            } catch (e) {
                console.warn(`[Piped] Instance ${pipedUrl} failed`);
            }
        }
        return null;
    }

    function createFallbackIframe(container, videoId) {
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&modestbranding=1`;
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
        iframe.setAttribute('allowfullscreen', '');
        iframe.className = 'project-video loaded'; // Use existing classes for styling
        
        const loader = container.querySelector('.video-loader');
        const videoEl = container.querySelector('.project-video');
        
        if (videoEl) videoEl.remove();
        container.appendChild(iframe);
        if (loader) loader.classList.add('hidden');
    }

    function setupProjectVideo(container) {
        const videoId = container.getAttribute('data-video-id');
        const videoEl = container.querySelector('.project-video');
        const loader = container.querySelector('.video-loader');
        let hasLoaded = false;

        if (!videoId || !videoEl) return;

        const loadVideo = async () => {
            if (hasLoaded) return;
            
            try {
                const streamUrl = await fetchVideoStream(videoId);

                if (streamUrl) {
                    videoEl.src = streamUrl;
                    
                    // Error fallback within video element
                    videoEl.onerror = () => {
                        console.warn(`[Video] Stream failed for ${videoId}, falling back to Iframe`);
                        createFallbackIframe(container, videoId);
                    };

                    videoEl.oncanplay = () => {
                        hasLoaded = true;
                        videoEl.classList.add('loaded');
                        if (loader) loader.classList.add('hidden');
                        videoEl.play().catch(() => {
                            // Autoplay might need interaction, but muted usually works
                        });
                    };
                } else {
                    throw new Error("No Piped stream found");
                }
            } catch (err) {
                console.warn(`[Video] Piped failed for ${videoId}:`, err.message);
                createFallbackIframe(container, videoId);
            }
        };

        // Use Intersection Observer to load video only when in viewport (Performance Optimization)
        const videoObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                loadVideo();
                videoObserver.unobserve(container);
            }
        }, { threshold: 0.1 });

        videoObserver.observe(container);
    }

    // Initialize all project videos
    document.querySelectorAll('.native-video-container').forEach(setupProjectVideo);

    // --- Contact Reveal & Copy Logic (Security Enhanced) ---
    const emailButton = document.getElementById('email-button');
    const emailDisplay = document.getElementById('email-display');
    const emailCopy = document.getElementById('email-copy');
    const contactItem = document.querySelector('.contact-item');

    // Email Obfuscation Parts
    const e_p1 = 'konan';
    const e_p2 = '111223';
    const e_p3 = '@';
    const e_p4 = 'gmail.com';
    const fullEmail = e_p1 + e_p2 + e_p3 + e_p4;
    
    // Create toast element once
    const toast = document.createElement('div');
    toast.className = 'copy-toast';
    toast.innerText = 'Copied to Clipboard!';
    document.body.appendChild(toast);

    function showToast() {
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2000);
    }

    if (emailButton && emailDisplay) {
        emailButton.addEventListener('click', (e) => {
            e.stopPropagation();
            contactItem.classList.toggle('active');
            if (contactItem.classList.contains('active')) {
                emailDisplay.innerText = fullEmail;
            }
        });

        const copyToClipboard = () => {
            navigator.clipboard.writeText(fullEmail).then(() => {
                showToast();
                contactItem.classList.remove('active');
            });
        };

        if (emailCopy) {
            emailCopy.addEventListener('click', (e) => {
                e.stopPropagation();
                copyToClipboard();
            });
        }
        
        emailDisplay.addEventListener('click', (e) => {
            e.stopPropagation();
            copyToClipboard();
        });
    }

    // Close panels when clicking outside
    document.addEventListener('click', () => {
        if (contactItem) contactItem.classList.remove('active');
    });

    // 3D Tilt Effect for Hero Image (Disabled on Touch)
    const heroImage = document.querySelector('.hero-image');
    const imageWrapper = document.querySelector('.hero-image .image-wrapper');
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    if (heroImage && imageWrapper && !isTouchDevice) {
        heroImage.addEventListener('mousemove', (e) => {
            const rect = heroImage.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -10; // Max 10 degrees
            const rotateY = ((x - centerX) / centerX) * 10; // Max 10 degrees

            imageWrapper.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        heroImage.addEventListener('mouseleave', () => {
            imageWrapper.style.transform = 'rotateX(0deg) rotateY(0deg)';
        });
    }

    // --- Hero Video Gallery Logic ---
    const heroVideos = [
        '05829d7a-9f2f-4bdb-86e3-57e136991896_hd.mp4',
        '1b138564-702e-4457-97fc-42d00525a76a_hd.mp4',
        '3ea4523a-903e-49cb-ad79-ad8bfc003efc_hd.mp4',
        '5f1d7136-8369-40a6-9c5d-c7bd481f8c74_hd.mp4',
        '6dc8e19f-3f02-44bc-9eca-aca7bca1cf7d_1080_hd.mp4',
        '83e943fc-e97e-440e-9f65-8dbc1372019a_1080_hd.mp4',
        'b64edb9f-787d-45e9-bb72-ca53b0468bea.mp4',
        'b798d88f-e9dd-45ea-b01c-29d31d94228d_hd.mp4',
        'cf4abeca-f4a1-4ef3-a014-8c8961cdb722_hd.mp4',
        'e66e8d2c-be50-44e7-ae44-6d885764374a_hd.mp4',
        'e756e892-446a-4f46-84d4-33e97a1623cc_hd.mp4',
        'fd30a1ff-ae66-4b36-a4c1-3707e610c152.mp4',
        'fea46441-0dd3-4b86-9a5e-89a5e44f3ddb_1080_hd.mp4'
    ];

    let currentVideoIdx = 0;
    const v1 = document.getElementById('hero-video-1');
    const v2 = document.getElementById('hero-video-2');
    let activeVideo = v1;
    let inactiveVideo = v2;

    function initHeroVideoGallery() {
        if (!v1 || !v2) return;

        // 1. Ensure the specific video is always first
        const priorityVideo = 'cf4abeca-f4a1-4ef3-a014-8c8961cdb722_hd.mp4';
        const otherVideos = heroVideos.filter(v => v !== priorityVideo);
        
        // 2. Shuffle only the other videos
        for (let i = otherVideos.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [otherVideos[i], otherVideos[j]] = [otherVideos[j], otherVideos[i]];
        }

        // 3. Reconstruct the list with the priority video at the start
        const finalPlaylist = [priorityVideo, ...otherVideos];
        
        // Update the global heroVideos array with the new sequence
        heroVideos.length = 0;
        heroVideos.push(...finalPlaylist);

        // Initial setup with the priority video
        activeVideo.src = `assets/videoAI/${heroVideos[currentVideoIdx]}`;
        activeVideo.load();
        activeVideo.play().catch(() => {
            document.addEventListener('click', () => activeVideo.play(), { once: true });
        });

        // Prepare the next video
        const nextIdx = (currentVideoIdx + 1) % heroVideos.length;
        inactiveVideo.src = `assets/videoAI/${heroVideos[nextIdx]}`;
        inactiveVideo.load();

        const handleVideoEnd = (e) => {
            const video = e.target;
            if (video !== activeVideo) return;
            transitionVideo();
        };

        v1.addEventListener('ended', handleVideoEnd);
        v2.addEventListener('ended', handleVideoEnd);
    }

    function transitionVideo() {
        currentVideoIdx = (currentVideoIdx + 1) % heroVideos.length;

        // Swap active/inactive
        const oldActive = activeVideo;
        const newActive = inactiveVideo;

        newActive.classList.add('active');
        oldActive.classList.remove('active');

        newActive.play().catch(() => {});

        activeVideo = newActive;
        inactiveVideo = oldActive;

        // Prepare the next video after a delay
        setTimeout(() => {
            const nextIdx = (currentVideoIdx + 1) % heroVideos.length;
            inactiveVideo.src = `assets/videoAI/${heroVideos[nextIdx]}`;
            inactiveVideo.load();
        }, 2000);
    }

    initHeroVideoGallery();

    // --- Counter Animation for Stats ---
    function animateCounters() {
        const counters = document.querySelectorAll('.stat-number');
        const countObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.getAttribute('data-target'), 10);
                    const duration = 1500; // ms
                    const startTime = performance.now();

                    function updateCount(now) {
                        const elapsed = now - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        const easeProgress = progress * (2 - progress); // easeOutQuad
                        const currentValue = Math.floor(easeProgress * target);
                        
                        if (target > 500) {
                            counter.innerText = currentValue.toLocaleString();
                        } else {
                            counter.innerText = currentValue;
                        }

                        if (progress < 1) {
                            requestAnimationFrame(updateCount);
                        } else {
                            if (target > 500) {
                                counter.innerText = target.toLocaleString();
                            } else {
                                counter.innerText = target;
                            }
                        }
                    }
                    requestAnimationFrame(updateCount);
                    observer.unobserve(counter);
                }
            });
        }, { threshold: 0.2 });

        counters.forEach(counter => countObserver.observe(counter));
    }
    animateCounters();

    // --- Timeline Scroll Progress Bar via IntersectionObserver ---
    const timeline = document.querySelector('.timeline');
    const timelineProgressFill = document.querySelector('.timeline-progress-fill');

    if (timeline && timelineProgressFill) {
        // Observe timeline items to drive fill progressively
        const timelineItems = timeline.querySelectorAll('.timeline-item');
        const totalItems = timelineItems.length;

        const timelineItemObserver = new IntersectionObserver((entries) => {
            let visibleCount = 0;
            timelineItems.forEach(item => {
                if (item.classList.contains('tl-seen')) visibleCount++;
            });
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.classList.contains('tl-seen')) {
                    entry.target.classList.add('tl-seen');
                    visibleCount++;
                }
            });
            const percent = Math.min((visibleCount / totalItems) * 100, 100);
            timelineProgressFill.style.height = percent + '%';
        }, { threshold: 0.4 });

        timelineItems.forEach(item => timelineItemObserver.observe(item));
    }

    // --- Back To Top Button via IntersectionObserver ---
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        // Watch hero section - show button when hero leaves view
        const heroSection = document.getElementById('hero');
        if (heroSection) {
            const backTopObserver = new IntersectionObserver(
                ([entry]) => backToTopBtn.classList.toggle('show', !entry.isIntersecting),
                { threshold: 0 }
            );
            backTopObserver.observe(heroSection);
        }

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // --- AI Chatbot Panel Logic ---
    const chatbotWidget = document.getElementById('chatbot-widget');
    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotPanel = document.getElementById('chatbot-panel');
    const chatbotBody = document.getElementById('chatbot-body');
    const optionBtns = document.querySelectorAll('.chat-option-btn');

    if (chatbotToggle && chatbotWidget && chatbotBody) {
        chatbotToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            chatbotWidget.classList.toggle('active');
        });

        chatbotPanel.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        // Close when clicking outside
        document.addEventListener('click', () => {
            chatbotWidget.classList.remove('active');
        });

        const responses = {
            ai: "Phi Hùng thiết kế kiến trúc Production AI Systems: điều phối Dynamic Model Routing giữa Groq Llama sub-second và DeepSeek-R1, ép buộc JSON Schema qua Tool Calling và Semantic Cache giảm 60% chi phí API & độ trễ.",
            projects: "Dự án nổi bật nhất của Phi Hùng là SOUNDSCAPE - nền tảng nghe nhạc trực tuyến chạy trên React với custom Audio Context API, và ERLC Auto-Rob Tool - phần mềm tự động hóa minigame viết bằng .NET 9 C#.",
            modding: "Phi Hùng là một game modder tích cực trên Nexus Mods với 9+ bản mod đã xuất bản. Anh ấy có kỹ năng dịch ngược (Reverse Engineering) game, decompile code bằng dnSpy/ILSpy và runtime patching bằng Harmony library.",
            contact: "Bạn có thể liên hệ Phi Hùng qua Facebook Messenger hoặc gửi Email trực tiếp bằng cách click Reveal ở phần Contact. Email của anh ấy là: konan111223@gmail.com."
        };

        optionBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const query = btn.getAttribute('data-query');
                const text = btn.innerText;

                // 1. Add user message
                const userMsg = document.createElement('div');
                userMsg.className = 'chat-message user-msg';
                userMsg.innerText = text;
                chatbotBody.appendChild(userMsg);
                chatbotBody.scrollTop = chatbotBody.scrollHeight;

                // 2. Simulate typing
                const typingMsg = document.createElement('div');
                typingMsg.className = 'chat-message bot-msg typing';
                typingMsg.innerText = "...";
                chatbotBody.appendChild(typingMsg);
                chatbotBody.scrollTop = chatbotBody.scrollHeight;

                setTimeout(() => {
                    // Remove typing placeholder
                    typingMsg.remove();

                    // Add bot message
                    const botMsg = document.createElement('div');
                    botMsg.className = 'chat-message bot-msg';
                    botMsg.innerText = responses[query] || "Xin lỗi, tôi chưa có dữ liệu cho câu hỏi này.";
                    chatbotBody.appendChild(botMsg);
                    chatbotBody.scrollTop = chatbotBody.scrollHeight;
                }, 600);
            });
        });
    }

    // --- Nexus Mods Filter Tabs Logic (Hardware-Accelerated View Transitions) ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    const modCards = document.querySelectorAll('.mod-card-v2');

    if (tabBtns.length > 0 && modCards.length > 0) {
        // Assign unique view-transition-name for native morphing
        modCards.forEach((card, idx) => {
            card.style.viewTransitionName = `mod-card-${idx}`;
        });

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filterValue = btn.getAttribute('data-filter');

                const applyFilter = () => {
                    modCards.forEach(card => {
                        const cardGame = card.getAttribute('data-game');
                        if (filterValue === 'all' || cardGame === filterValue) {
                            card.classList.remove('filter-hidden');
                            card.classList.add('filter-show');
                        } else {
                            card.classList.remove('filter-show');
                            card.classList.add('filter-hidden');
                        }
                    });
                };

                // Use View Transitions API if supported, otherwise instant clean fallback
                if (!document.startViewTransition) {
                    applyFilter();
                } else {
                    document.startViewTransition(() => applyFilter());
                }
            });
        });
    }

});

