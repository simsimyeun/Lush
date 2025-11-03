$(document).ready(function(){
    dragUi('#brandPolicyCon > div > ul');
    dragUi('#aboutLushCon > div > ul');
    darkMode();
    byeDarkMode();
    fullPageScroll();
    // touchInner();
    addRemove();
    // touchTrigger();
});


function dragUi(scrolling){
    let isDragging = false;
    let startX = 0;
    let scrollLeft = 0;

    $(scrolling).on("mousedown", function(e){
        isDragging = true;
        startX = e.pageX - $(this).offset().left;
        scrollLeft = $(this).scrollLeft();
        $(this).css("cursor", "grabbing");
    });

    $(document).on("mousemove", function(e){
        if (!isDragging) return;
        var x = e.pageX - $(scrolling).offset().left;
        var walk = (x - startX) * 1;
        $(scrolling).scrollLeft(scrollLeft - walk);
    });

    $(document).on("mouseup", function(){
        isDragging = false;
        $(scrolling).css("cursor", "grab");
    });
}

function darkMode(page){
    const darkModePages = [3, 5, 6];
    
    if(darkModePages.includes(page)){
        const $currentInner = $("section > div").eq(page - 1).find(".innerCon");
        if($currentInner.length && $currentInner.hasClass("active")){
            $("body").addClass("darkMode");
        }else{
            $("body").removeClass("darkMode");
        }
    }else{
        $("body").removeClass("darkMode");
    }
}

function byeDarkMode(){
    $("h1").click(function(){
        $("body").removeClass("darkMode");
    });
    $("aside ol li:last-child").click(function(){
        $("body").removeClass("darkMode");
    });
}

function whatDevice(){
     return ( 'ontouchstart' in window ) || navigator.maxTouchPoints > 0;
}

function initScroll(){
    if(whatDevice()){
        window.addEventListener("touchmove", function(e){
            if(e.target.closest('.innerCon, .innerCon > ul, .innerCon > div > ol')) return;
            e.preventDefault();
        }, { passive: false });
    }else{
        window.addEventListener("wheel", function(e){
            if(e.target.closest('.innerCon, .innerCon > ul, .innerCon > div > ol')) return;
            e.preventDefault();
        }, { passive: false });
    }
}

function isScrollable(el){
    return el.scrollHeight > el.clientHeight;
}

function scrollToTop(){
    $("html, body").scrollTop(0);
}

function updateActive(page){
    const $tab01 = $('nav ul li a');
    const $tab02 = $('aside ol li');

    $tab01.removeClass('active');
    $tab02.removeClass('active');

    if(page > 1){
        $tab01.eq(page - 2).addClass('active');
    }
    $tab02.eq(page - 1).addClass('active');
}

function resetInner(){
        $(".innerCon").removeClass("active");
        $("[id$='Con'] h2").removeClass("active");
        animatePage = {};
}

function tabClick(setPage, scrollToPage){
    $('nav ul li a').click(function(e){
        e.preventDefault();
        const page = $(this).parent().index() + 2;
        setPage(page);
        scrollToPage(page);
    });

    $('aside ol li').click(function(e){
        e.preventDefault();
        const page = $(this).index() + 1;
        setPage(page);
        scrollToPage(page);
    });

    $('aside li:last-child, h1').click(function(e){
        e.preventDefault();
        setPage(1);
        scrollToPage(1);
    });
}

function scrollEvents(handler){
    const isTouch = whatDevice();

    const checkScrollable = (target, direction) => {
        const scrollable = target.closest('.innerCon, .innerCon > ul, .innerCon > div > ol');
        if(!scrollable) return false;

        const atBottom = scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 1;
        const atTop = scrollable.scrollTop <= 0;

        if(direction === "down" && !atBottom) return true;
        if(direction === "up" && !atTop) return true;

        return false;
    };

    if(isTouch){
        let touchStartY = 0;

        $(window).on("touchstart", function(e){
            touchStartY = e.originalEvent.touches[0].clientY;
        });

        $(window).on("touchend", function(e){
            if($("html, body").is(":animated")) return;

            const touchEndY = e.originalEvent.changedTouches[0].clientY;
            const diff = touchStartY - touchEndY;
            if(Math.abs(diff) < 70) return;

            const direction = diff > 0 ? "down" : "up";
            const $target = $(e.target).closest('.innerCon, .innerCon > ul, .innerCon > div > ol');

            if($target.length){
                if(checkScrollable($target[0], direction)) return;
            }

            handler(direction);
        });
    }else{
        $(window).on("wheel", function(e){
            if($("html, body").is(":animated")) return;

            const direction = e.originalEvent.deltaY > 0 ? "down" : "up";
            const $target = $(e.target).closest('.innerCon, .innerCon > ul, .innerCon > div > ol');

            if($target.length){
                if(checkScrollable($target[0], direction)) return;
            }

            handler(direction);
        });
    }
}

function pageHandler(setPage, getPage, scrollToPage, animatePage){
    let isLocked = false;

    return function(direction){
        if(isLocked) return;

        const $sections = $("section > div");
        let page = getPage();
        let currentSection = $sections.eq(page - 1);
        let inner = currentSection.find(".innerCon");

        if(direction === "down" && inner.length && !animatePage[page]){
            currentSection.find("h2").addClass("active");
            inner.addClass("active");
            animatePage[page] = true;

            darkMode(page);

            isLocked = true;
            setTimeout(() => {
                isLocked = false;
            }, 700);

            return;
        }

        resetInner();

        if(direction === "down" && page < $sections.length){
            setPage(++page);
        }else if(direction === "up" && page > 1){
            setPage(--page);
        }

        animatePage[page] = false;
        setPage(page);
        scrollToPage(page);

        darkMode(getPage());
    };
}

function fullPageScroll(){
    initScroll();
    scrollToTop();

    const $total = $("html, body");
    let page = 1;
    let animatePage = {};

    const getPage = () => page;
    const setPage = (newPage) => { page = newPage; };

    function scrollToPage(page){
        const posTop = (page - 1) * $(window).height();
        $total.animate({ scrollTop: posTop }, 500, function(){
            updateActive(page);
        });
    }

    $(window).on("resize", function(){
        scrollToPage(getPage());
    });

    tabClick(setPage, scrollToPage);
    scrollEvents(pageHandler(setPage, getPage, scrollToPage, animatePage));
    touchInner();
}

function touchInner(){
    const scrollables = document.querySelectorAll('.innerCon, .innerCon > ul, .innerCon > div > ol');

    scrollables.forEach(el => {
        el.addEventListener('touchmove', function(e){
            const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;

            if(!atBottom){
                const touch = e.touches[0];
                const deltaY = (el._lastTouchY || touch.clientY) - touch.clientY;
                el._lastTouchY = touch.clientY;

                if(deltaY > 0){
                    e.stopPropagation();
                    e.preventDefault();
                }
            }
        }, { passive: false });

        el.addEventListener('touchend', function(){
            el._lastTouchY = null;
        });

        el.addEventListener('wheel', function(e){
            const delta = e.deltaY;
            const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;

            if(delta > 0 && !atBottom){
                e.stopPropagation();
                e.preventDefault();
            }
        }, { passive: false });
    });
}

function addRemove(){
    $(".mui").click(function(){
        $(this).toggleClass('active');
        $("nav").toggleClass('active');
    });

    $(".fBtn").click(function(){
        $(this).addClass('active');
        $("footer").addClass('active');
    });

    $(".fClose").click(function(){
        $(this).addClass('active');
        $("footer").removeClass('active');
        $(".fBtn").removeClass('active');
    });
}

function setFullPageHeight(){
  let vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
}
window.addEventListener('resize', setFullPageHeight);
window.addEventListener('load', setFullPageHeight);

// function touchTrigger(){
//     $("#aboutLushCon .innerCon ul").on("touchstart", function(){
//         $("#aboutLushCon .innerCon > div > p").addClass('active');
//     });
// }