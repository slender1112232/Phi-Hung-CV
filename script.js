document.addEventListener('DOMContentLoaded', () => {
    
    // --- Navbar Scroll Effect ---
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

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
        threshold: 0.15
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

    // Active link highlighting on scroll
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        let current = '';
        const scrollY = window.scrollY;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            // Add offset for header
            if (scrollY >= (sectionTop - 150)) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(a => {
            a.classList.remove('active');
            if (a.getAttribute('href') === `#${current}`) {
                a.classList.add('active');
            }
        });
    });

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

});
