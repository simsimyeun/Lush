// $(document).ready(function(){
//     dragUi('#brandPolicyCon > div > ul');
//     dragUi('#aboutLushCon > div > ul');
//     darkMode();
//     byeDarkMode();
//     fullPageScroll();
//     // touchInner();
//     addRemove();
//     setFullPageHeight();
// });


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
            if(e.target.closest('.innerCon')) return;
            e.preventDefault();
        }, { passive: false });
    }else{
        window.addEventListener("wheel", function(e){
            if(e.target.closest('.innerCon')) return;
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
    if(whatDevice()){
        let touchStartY = 0;

        $(window).on("touchstart", function(e){
            touchStartY = e.originalEvent.touches[0].clientY;
        });

        $(window).on("touchend", function(e){
            if($("html, body").is(":animated")) return;

            const touchEndY = e.originalEvent.changedTouches[0].clientY;
            const diff = touchStartY - touchEndY;

            if(Math.abs(diff) < 70) return;

            const $target = $(e.target).closest('.innerCon');
            if($target.length && isScrollable($target[0])){
                return;
            }

            const direction = diff > 0 ? "down" : "up";
            handler(direction);
        });

    }else{
        $(window).on("wheel", function(e){
            if($("html, body").is(":animated")) return;

            const $target = $(e.target).closest('.innerCon');
            if($target.length && isScrollable($target[0])){
                return;
            }

            const direction = e.originalEvent.deltaY > 0 ? "down" : "up";
            handler(direction);
        });
    }
}

/*
function scrollEvents(handler){
    if(whatDevice()){
        let touchStartY = 0;

        $(window).on("touchstart", function(e){
            touchStartY = e.originalEvent.touches[0].clientY;
        });

        $(window).on("touchend", function(e){
            if($("html, body").is(":animated")) return;

            const touchEndY = e.originalEvent.changedTouches[0].clientY;
            const diff = touchStartY - touchEndY;

            if(Math.abs(diff) < 70) return;

            const $target = $(e.target).closest('.innerCon, .innerCon > ul, .innerCon > div > ol');
            if($target.length && isScrollable($target[0])){
                return;
            }

            const direction = diff > 0 ? "down" : "up";
            handler(direction);
        });

    }else{
        $(window).on("wheel", function(e){
            if($("html, body").is(":animated")) return;

            const $target = $(e.target).closest('.innerCon, .innerCon > ul, .innerCon > div > ol');
            if($target.length && isScrollable($target[0])){
                return;
            }

            const direction = e.originalEvent.deltaY > 0 ? "down" : "up";
            handler(direction);
        });
    }
}
*/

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
}

function touchInner(){
    const scrollTarget = $('.innerCon, .innerCon *');
    $(scrollTarget).on("touchmove", function(e){
        var el = this;
        var scrollTop = el.scrollTop;
        var scrollHeight = el.scrollHeight;
        var height = el.clientHeight;

        var touch = e.originalEvent.touches[0];
        var deltaY = touch.clientY - (this._lastTouchY || touch.clientY);
        this._lastTouchY = touch.clientY;

        if(deltaY > 0 && scrollTop <= 0){
            return;
        }else if(deltaY < 0 && scrollTop + height >= scrollHeight){
            return;
        }else{
            e.stopPropagation();
        }
    });

    $(scrollTarget).on("touchend", function(e){
        this._lastTouchY = null;
    });
    // const scrollable = document.querySelector('.innerCon, .innerCon *');

    // scrollable.addEventListener('touchmove', function(e){
    //   e.stopPropagation();
    // }, { passive: false });
    
    // scrollable.addEventListener('wheel', function(e){
    //   e.stopPropagation();
    // }, { passive: false });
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


























function fullPage(){
    window.addEventListener("wheel", function(e){
        e.preventDefault();
    },{passive : false});
    
    const $total = $("html, body");
    let page = 1;
    let animatePage = {};
    const $tab01 = $('nav ul li a');
    const $tab02 = $('aside ol li');
     
    $total.animate({scrollTop:0},5);
    
    $tab01.click(function(){
        page = $(this).index() + 1;

        $($tab02).removeClass('active');
        $($tab02).eq(page - 0).addClass('active');
    });

    $tab02.click(function(){
        page = $(this).index() + 1;

        $($tab02).removeClass('active');
        $(this).addClass('active');
    });

    $('aside li:last-child').click(function(){
        page = 1;
        $tab02.eq(0).addClass("active");
    });

    let touchStartY = 0;

    $(window).on("wheel", function(e){
        if($total.is(":animated")) return;

        let direction = e.originalEvent.deltaY > 0 ? "down" : "up";
        handler(direction);
    });

    $(window).on("touchstart", function(e){
        touchStartY = e.originalEvent.touches[0].clientY;
    });

    $(window).on("touchend", function(e){
        if($total.is(":animated")) return;

        let touchEndY = e.originalEvent.changedTouches[0].clientY;
        let diff = touchStartY - touchEndY;

        if(Math.abs(diff) < 10) return;

        let direction = diff > 0 ? "down" : "up";
        handler(direction);
    });

    function handler(direction){
        let currentSection = $("section > div").eq(page - 1);
        let inner = currentSection.find(".innerCon");

        if(direction === "down" && inner.length && !animatePage[page]){
            let subTitle = currentSection.find("h2");
            inner.addClass("active");
            subTitle.addClass("active");

            animatePage[page] = true;
            return;
        }

        resetInner();

        if(direction === "down"){
            if(page >= 6) return;
            page++;
        } else {
            if(page <= 1) return;
            page--;
        }

        var posTop = (page - 1) * $(window).height();
        $total.animate({scrollTop : posTop});

        $($tab01).removeClass('active');
        $($tab02).removeClass('active');
        if(page > 1){
            $tab01.eq(page - 2).addClass('active');
        }
        $($tab02).eq(page - 1).addClass('active');
    }

    function resetInner(){
        $(".innerCon").removeClass("active");
        $("[id$='Con'] h2").removeClass("active");
        animatePage = {};
    }
}

function fullPageScrolling(){
    window.addEventListener("wheel", function(e){
        e.preventDefault();
    }, {passive : false});

    const $total = $("html, body");
    let page = 1;
    let animatePage = {};
    const $tab01 = $('nav ul li a');
    const $tab02 = $('aside ol li');

    $total.scrollTop(0);

    function updateActive(page, source){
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

    $tab01.click(function(e){
        e.preventDefault();

        page = $(this).parent().index() + 2;

        updateActive(page, 'nav');

        let posTop = (page - 1) * $(window).height();
        $total.animate({scrollTop: posTop});
        resetInner();
    });

    $tab02.click(function(e){
        e.preventDefault();

        page = $(this).index() + 1;

        updateActive(page, 'aside');

        let posTop = (page - 1) * $(window).height();
        $total.animate({scrollTop: posTop});
        resetInner();
    });

    $('aside li:last-child').click(function(e){
        e.preventDefault();

        page = 1;

        updateActive(page, 'aside');

        $total.animate({scrollTop: 0});
        resetInner();
    });

    let touchStartY = 0;

    $(window).on("wheel", function(e){
        if($total.is(":animated")) return;

        let direction = e.originalEvent.deltaY > 0 ? "down" : "up";
        handler(direction);
    });

    $(window).on("touchstart", function(e){
        touchStartY = e.originalEvent.touches[0].clientY;
    });

    $(window).on("touchend", function(e){
        if($total.is(":animated")) return;

        let touchEndY = e.originalEvent.changedTouches[0].clientY;
        let diff = touchStartY - touchEndY;

        if (Math.abs(diff) < 50) return;

        let direction = diff > 0 ? "down" : "up";
        handler(direction);
    });

    function handler(direction){
        let currentSection = $("section > div").eq(page - 1);
        let inner = currentSection.find(".innerCon");

        if(direction === "down" && inner.length && !animatePage[page]){
            let subTitle = currentSection.find("h2");
            inner.addClass("active");
            subTitle.addClass("active");

            animatePage[page] = true;
            return;
        }

        resetInner();

        if(direction === "down"){
            if(page >= 6) return;
            page++;
        }else{
            if(page <= 1) return;
            page--;
        }

        let posTop = (page - 1) * $(window).height();
        $total.animate({ scrollTop: posTop }, 500, function(){
            $tab01.removeClass('active');
            $tab02.removeClass('active');
            updateActive(page, 'wheel');
        });
        // $total.animate({scrollTop : posTop});
    }
}

function dragXYUi(scrolling){
    let isDragging = false;
    let startX = 0, startY = 0;
    let scrollLeft = 0, scrollTop = 0;

    $(scrolling).on("mousedown", function(e){
        isDragging = true;
        startX = e.pageX - $(this).offset().left;
        startY = e.pageY - $(this).offset().top;
        scrollLeft = $(this).scrollLeft();
        scrollTop = $(this).scrollTop();
        $(this).css("cursor", "grabbing");
        e.preventDefault();
    });

    $(document).on("mousemove", function(e){
        if (!isDragging) return;

        const x = e.pageX - $(scrolling).offset().left;
        const y = e.pageY - $(scrolling).offset().top;

        const walkX = x - startX;
        const walkY = y - startY;

        $(scrolling).scrollLeft(scrollLeft - walkX);
        $(scrolling).scrollTop(scrollTop - walkY);
    });

    $(document).on("mouseup", function(){
        isDragging = false;
        $(scrolling).css("cursor", "grab");
    });
}

/*
$(document).ready(function(){
    dragUi('#brandPolicyCon > div > ul');
    dragUi('#aboutLushCon > div > ul');
    darkMode();
    byeDarkMode();
    fullPageScroll();
    // touchInner();
    addRemove();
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

function initScroll(){
    window.addEventListener("wheel", function(e){
        e.preventDefault();
    }, {passive : false});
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

function scrollTouch(handler){
    let touchStartY = 0;

    $(window).on("wheel", function(e){
        if($("html, body").is(":animated")) return;
        console.log(e.target);

        // if($(e.target).closest('#ideologyCon >.innerCon > ul').length > 0) return;
        
        const direction = e.originalEvent.deltaY > 0 ? "down" : "up";
        handler(direction);
    });

    $(window).on("touchstart", function(e){
        touchStartY = e.originalEvent.touches[0].clientY;
    });

    $(window).on("touchend", function(e){
        if($("html, body").is(":animated")) return;

        // if($(e.target).closest('#ideologyCon >.innerCon > ul').length > 0) return;

        let touchEndY = e.originalEvent.changedTouches[0].clientY;
        let diff = touchStartY - touchEndY;

        if(Math.abs(diff) < 70) return;

        let direction = diff > 0 ? "down" : "up";
        handler(direction);
    });
}

function pageHandler(setPage, getPage, scrollToPage, animatePage){
    return function(direction){
        const $sections = $("section > div");
        let page = getPage();
        let currentSection = $sections.eq(page - 1);
        let inner = currentSection.find(".innerCon");

        if(direction === "down" && inner.length && !animatePage[page]){
            currentSection.find("h2").addClass("active");
            inner.addClass("active");
            animatePage[page] = true;

            darkMode(page);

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
        resetInner();
    }

    $(window).on("resize", function(){
        scrollToPage(getPage());
    });

    tabClick(setPage, scrollToPage);
    scrollTouch(pageHandler(setPage, getPage, scrollToPage, animatePage));
}

function touchInner(){
    // $(".innerCon").on("touchmove", function(e){
    //     var el = this;
    //     var scrollTop = el.scrollTop;
    //     var scrollHeight = el.scrollHeight;
    //     var height = el.clientHeight;

    //     var touch = e.originalEvent.touches[0];
    //     var deltaY = touch.clientY - (this._lastTouchY || touch.clientY);
    //     this._lastTouchY = touch.clientY;

    //     if(deltaY > 0 && scrollTop <= 0){
    //         return;
    //     }else if(deltaY < 0 && scrollTop + height >= scrollHeight){
    //         return;
    //     }else{
    //         e.stopPropagation();
    //     }
    // });

    // $(".innerCon").on("touchend", function(e){
    //     this._lastTouchY = null;
    // });
    const scrollable = document.querySelector('.innerCon');

    scrollable.addEventListener('touchmove', function(e){
      e.stopPropagation();
    }, { passive: false });
    
    scrollable.addEventListener('wheel', function(e){
      e.stopPropagation();
    }, { passive: false });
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
*/