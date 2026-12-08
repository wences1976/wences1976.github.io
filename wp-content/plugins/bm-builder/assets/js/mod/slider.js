//mod -> post navi
//mod -> slider

(function($){

    "use strict";
	
	var UxCBMod = [];
	let ux_browser = sea_get_browser();
	//window
	UxCBMod.win = $(window);
	UxCBMod.doc = $(document);
	UxCBMod.body = $('body');
	
	//bm tab slider
	UxCBMod.fnBMTabSlider = function(sliderWrap){
		sliderWrap.each(function(){
			var slider = $(this),
				moduleInside = slider.parents('.module-inside'),
				defaultLogo = 'default-logo',
				defaultMenu = 'default-menu',
				firstLogo = slider.find('.bm-tab-slider-trigger-item:first-child').find('.bm-tab-slider-trigger-tilte').data('logocolor'),
				firstMenu = slider.find('.bm-tab-slider-trigger-item:first-child').find('.bm-tab-slider-trigger-tilte').data('menucolor');
				
			var currentModuleInsideClass = '';
			var sliderSpacing = slider.offset().top;

			if(UxCBMod.body.hasClass('alt-logo')) {
				defaultLogo = 'alt-logo';
			}

			if($('.non_bg_header').length && $('.page_from_top').length) {
				if(defaultLogo != firstLogo && sliderSpacing < 80) {
					defaultLogo = firstLogo;
					UxCBMod.body.removeClass(defaultLogo).addClass(firstLogo);
				}
				if(defaultMenu != firstMenu && sliderSpacing < 80) {
					defaultMenu = firstMenu;
					UxCBMod.body.removeClass(defaultMenu).addClass(firstMenu);
				}
			}
			
			if(Modernizr.touchevents){

				slider.find('.bm-tab-slider-trigger-tilte').on('touchstart', function(e) {
					var titleItem = $(this),
						itemID    = titleItem.data('id'),
						logoColor = titleItem.data('logocolor'),
						menuColor = titleItem.data('menucolor'); 
	
					if($('.non_bg_header').length && $('.page_from_top').length) {

						if(defaultLogo != logoColor && sliderSpacing < 80) {
							UxCBMod.body.removeClass(defaultLogo).addClass(logoColor);
							defaultLogo = logoColor;
						}
					 
						if(defaultMenu != menuColor && sliderSpacing < 80) {
							UxCBMod.body.removeClass(defaultMenu).addClass(menuColor);
							defaultMenu = menuColor;
						}

						if(UxCBMod.body.hasClass('default-logo-menu-mobile')) {
						 		UxCBMod.body.removeClass('default-logo-menu-mobile');
					 	}
					 	if(UxCBMod.body.hasClass('alt-logo-menu-mobile')) {
					 		UxCBMod.body.removeClass('alt-logo-menu-mobile');
					 	}
					}
	
					if( !titleItem.parents('.bm-tab-slider-trigger').siblings('.bm-tab-slider-img').find('#'+itemID).hasClass('bm-active') ) {
						moduleInside.removeClass(currentModuleInsideClass);
						currentModuleInsideClass = itemID;
						moduleInside.addClass(itemID);
						titleItem.parents('.bm-tab-slider-trigger').siblings('.bm-tab-slider-img').find('#'+itemID).addClass('bm-active');
						titleItem.parents('.bm-tab-slider-trigger').siblings('.bm-tab-slider-img').find('#'+itemID).siblings('.bm-tab-slider-img-item').removeClass('bm-active');
					}
	
					if(!titleItem.hasClass('bm-active')) {
						titleItem.addClass('bm-active');
						titleItem.parent('.bm-tab-slider-trigger-item').siblings().find('.bm-tab-slider-trigger-tilte').removeClass('bm-active');
						e.preventDefault();
						return false;
					}
				});
	
			} else {

				slider.find('.bm-tab-slider-trigger-tilte').hover(function(){
					var titleItem = $(this),
						itemID    = titleItem.data('id'),
						logoColor = titleItem.data('logocolor'),
						menuColor = titleItem.data('menucolor'); 
					if($('.non_bg_header').length && $('.page_from_top').length) {
						if(defaultLogo != logoColor && sliderSpacing < 80) {
							UxCBMod.body.removeClass(defaultLogo).addClass(logoColor);
							defaultLogo = logoColor;
						}
					}
					if($('.non_bg_header').length && $('.page_from_top').length) {
						if(defaultMenu != menuColor && sliderSpacing < 80) {
							UxCBMod.body.removeClass(defaultMenu).addClass(menuColor);
							defaultMenu = menuColor;
						}
					}
	
					if(!titleItem.hasClass('bm-active')) {
						titleItem.addClass('bm-active');
						titleItem.parent('.bm-tab-slider-trigger-item').siblings().find('.bm-tab-slider-trigger-tilte').removeClass('bm-active');
					}
	
					if( !titleItem.parents('.bm-tab-slider-trigger').siblings('.bm-tab-slider-img').find('#'+itemID).hasClass('bm-active') ) {
						titleItem.parents('.bm-tab-slider-trigger').siblings('.bm-tab-slider-img').find('#'+itemID).addClass('bm-active');
						titleItem.parents('.bm-tab-slider-trigger').siblings('.bm-tab-slider-img').find('#'+itemID).siblings('.bm-tab-slider-img-item').removeClass('bm-active');
					}
					
					moduleInside.removeClass(currentModuleInsideClass);
					currentModuleInsideClass = itemID;
					moduleInside.addClass(itemID);
	
				},function(){
					return false;
				});
	
			}
		});
	}

	//function scroll out effect
    UxCBMod.fnSrolloutEffect = function(srolloutEffects){
        gsap.registerPlugin(ScrollTrigger);
        srolloutEffects.each(function(){
            let srolloutEffect = $(this).find('.grid-item-img');
            srolloutEffect.parents('.slider-mod-wrap').css({'overflow':'hidden'})
            let transY = srolloutEffect.height() / 4,
            	mask = $(this).find('.scroll-out-effect-mask')
            let tl = gsap.timeline({ 
                scrollTrigger: {
                    trigger: srolloutEffect, 
                    scrub:  true,
                    start: "top top",
                    end: "bottom top", 
                   // markers: true,
                    onEnter: () => {}
                }
            });
            tl.to(
                srolloutEffect, { css:{filter:'grayscale(1)', y:transY}, duration: .4 }
            )
            if (mask.length) {
            	tl.to(
                	mask, { opacity: 1, duration: .4 }, 0
            	)	
            }
        });
    }
	
	//carousel
	UxCBMod.fnCarousel = function(carouselWrap){
		carouselWrap.each(function(){
			var carousel = $(this),
			carouselParent     = carousel.parent('.slider-mod-wrap'),
			carouselParentTopSpacing = carouselParent.offset().top,
			carouselMargin     = carousel.data('margin'),
			carouselMarginMobil= carousel.data('marginmobile'),
			carouselCenter     = carousel.data('center'),
			carouselItem       = carousel.data('item'),
			carouselMobileItem = carousel.data('mobileitem'),
			carouselAutoW      = carousel.data('autowidth'),
			carouselSlideby    = carousel.data('slideby'),
			carouselAuto       = carousel.data('auto'),
			carousePlayTimeout = carousel.data('autoplaytimeout'),
			carouselShowdot    = carousel.data('showdot'),
			carouselShownav    = carousel.data('nav'),
			carouselAnimateIn  = carousel.data('animatein'),
			carouselAnimateOut = carousel.data('animateout'),
			carouselLoop	   = carousel.data('loop'),
			carouselLazyLoad   = carousel.data('lazy'),
			carouselTransiSpeed= carousel.data('transition'),
			carouselMouseDrag = carousel.data('mousedrag'),
			carouselMouseWheel = carousel.data('mousewheel'),
			carouselRandom = carousel.data('random'),
			carouselAutohide = carousel.data('autohide');

			var currentModuleInsideClass = '',
				randomFirstItemPostClass;
			
			setTimeout(function(){

				var _default_logo = 'default-logo'; 
				if(UxCBMod.body.hasClass('alt-logo')) {
					_default_logo = 'alt-logo';
				}
				var _default_menu = 'default-menu'; 
				if(UxCBMod.body.hasClass('alt-menu')) {
					_default_menu = 'alt-menu';
				}

				var allow_change_logo = false;
				if($('.non_bg_header').length && $('.page_from_top').length && carousel.parents('.slider-style1').length) {
					allow_change_logo = true;
				}

				carousel.owlCarousel({
					margin          : carouselMargin,
					loop            : carouselLoop,
					autoWidth       : carouselAutoW,
					center          : carouselCenter,
					animateIn       : carouselAnimateIn,
					animateOut      : carouselAnimateOut,
					slideSpeed      : carouselTransiSpeed,
					mouseDrag       : carouselMouseDrag,
					paginationSpeed : 400,
					items           : carouselItem,
					autoplay        : carouselAuto,
					responsiveClass : true,
					navText         : ["",""],
					slideBy         : carouselSlideby,
					dots            : carouselShowdot,
					nav             : carouselShownav,
					autoplayTimeout : carousePlayTimeout,
					smartSpeed		: carouselTransiSpeed,
					lazyLoad: carouselLazyLoad,
					responsive: {
						0:{
							items: carouselMobileItem,
							margin: carouselMarginMobil
						}, 
						481:{
							items: carouselItem,
							margin: carouselMarginMobil
						}, 
						769:{
							items: carouselItem,
							margin: carouselMargin
						}
					},
					onInitialize: function (element) {
						var moduleInside = carousel.parents('.module-inside'),
						    firstItemPostClass = carousel.children().first().data('id'),
						    _first_logo,
						    _first_menu;
						randomFirstItemPostClass = firstItemPostClass;
						if (carouselRandom) {
							carousel.children().sort(function(){
								return Math.round(Math.random()) - 0.5;
							}).each(function(){
								$(this).appendTo(carousel);
							});
							
							randomFirstItemPostClass = carousel.children().first().data('id');
							if(randomFirstItemPostClass !== firstItemPostClass){
								moduleInside.removeClass(firstItemPostClass).addClass(randomFirstItemPostClass);
							}

						}
						_first_logo = carousel.children().first().attr('data-logocolor');
						_first_menu = carousel.children().first().attr('data-menucolor');
						if (allow_change_logo && carouselParentTopSpacing < 80) {
							//change logo menu color based on the 1st slide item
							if (_first_logo != undefined) {
								UxCBMod.body.removeClass(_default_logo).addClass(_first_logo);
								_default_logo = _first_logo;
							}
							if (_first_menu != undefined) {
								UxCBMod.body.removeClass(_default_menu).addClass(_first_menu);
								_default_menu = _first_menu;
							}
						}
						
					}
				});

				var real_default_logo = _default_logo,
					real_default_menu = _default_menu;

				if(carouselParent.find('.slider-arrow-left').length) {
					carouselParent.find('.slider-arrow-left').on('touchstart click', function() {
						carousel.trigger('prev.owl.carousel', [carouselTransiSpeed]);
						return false;
					});
				}
				
				if(carouselParent.find('.slider-arrow-right').length) {
					carouselParent.find('.slider-arrow-right').on('touchstart click', function() {
						carousel.trigger('next.owl.carousel', [carouselTransiSpeed]);
						return false;
					});
				}

				//Reset autoplaytimeout
				carousel.on('changed.owl.carousel', function(e) {
					if(carouselAuto){
			        	carousel.trigger('stop.owl.autoplay');
			        	carousel.trigger('play.owl.autoplay');
			        } 
			    });

				//Press keybord to navigation
				$(document).on('keydown', function( event ) {
				    if(event.keyCode == 37) {
				        carousel.trigger('prev.owl');
				        carousel.trigger('stop.owl.autoplay');
				    }
				    if(event.keyCode == 39) {
				        carousel.trigger('next.owl');
				        carousel.trigger('stop.owl.autoplay');
				    }
				});

				//Mouse Wheel
				if(carouselMouseWheel){
					var _deltaY = 0; 
					carousel.on('mousewheel wheel DOMMouseScroll MozMousePixelScroll', '.owl-stage', sea_debounce(function(e) {
						if( ux_browser.name == 'Firefox') {
							if(e.originalEvent.deltaY > 0) {
								_deltaY = 1;
							} else if(e.originalEvent.deltaY < 0) {
								_deltaY = -1;
							} 
						} else {
							if(e.originalEvent.deltaY > 3) {
								_deltaY = 1;
							} else if(e.originalEvent.deltaY < -3) {
								_deltaY = -1;
							}
						}
						
						if(_deltaY < 0|| e.originalEvent.deltaX > 0) { 
							carousel.trigger('prev.owl'); 
						} else if (_deltaY > 0 || e.originalEvent.deltaX < 0) { 
							carousel.trigger('next.owl'); 
						} else {}

					}, 120, {immediate:true})); 

					carousel.on('mousewheel wheel DOMMouseScroll MozMousePixelScroll', '.owl-stage', function(e) { 
						e.preventDefault();
					});
				}

				//Auto-hiding 
				UxCBMod.sliderAutoHiding = function(){
					var seaSliderTimer;
					UxCBMod.sliderIdel = function(){
						var seaSliderTimer; 
					    // DOM Events
					    document.onmousemove = UxCBMod.sliderAutoHideResetTimer;
					    document.onkeypress = UxCBMod.sliderAutoHideResetTimer;
					    document.onmousedown = UxCBMod.sliderAutoHideResetTimer; 
					    document.ontouchstart = UxCBMod.sliderAutoHideResetTimer;
						document.onclick = UxCBMod.sliderAutoHideResetTimer;
						document.onscroll = UxCBMod.sliderAutoHideResetTimer; 
					}

					UxCBMod.sliderIdeling = function() {
						if(!UxCBMod.body.hasClass('sea-slide-hide')){
							UxCBMod.body.addClass('sea-slide-hide')
						}
				    } 

					UxCBMod.sliderAutoHideResetTimer = function() {
						if(UxCBMod.body.hasClass('sea-slide-hide')){
				    		UxCBMod.body.removeClass('sea-slide-hide')
				    	}
				        clearTimeout(seaSliderTimer);
				        seaSliderTimer = setTimeout(UxCBMod.sliderIdeling, 3000);
				    }
				    UxCBMod.sliderAutoHideResetTimer();
					UxCBMod.sliderIdel();
				}

				if(carouselAutohide) {
					UxCBMod.sliderAutoHiding()
				}

				carousel.on('changed.owl.carousel', function(event){
					var currentItem = event.item.index + 1;
					var currentItemPost = carousel.find('.owl-item:nth-child('+currentItem+')').find('section');
					var currentItemPostClass = carousel.find('.owl-item:nth-child('+currentItem+')').find('section').data('id');
					var moduleInside = carousel.parents('.module-inside');
					var currentItemLogoColor = currentItemPost.attr('data-logocolor'); 
					var currentItemMenuColor = currentItemPost.attr('data-menucolor');
					
					moduleInside.removeClass(currentModuleInsideClass).removeClass(randomFirstItemPostClass);
					currentModuleInsideClass = currentItemPostClass;
					moduleInside.addClass(currentItemPostClass);

					//set logo color
					if(allow_change_logo) {
						carouselParentTopSpacing = carouselParent.offset().top;
 						if(carouselParentTopSpacing < 80){
 							if(!UxCBMod.body.hasClass('header-scrolled')) {
								if(_default_logo != currentItemLogoColor) {
							  		UxCBMod.body.removeClass(_default_logo).addClass(currentItemLogoColor);
							 		_default_logo = currentItemLogoColor;
							 	}
							 	if(_default_menu != currentItemMenuColor) {
							  		UxCBMod.body.removeClass(_default_menu).addClass(currentItemMenuColor);
							 		_default_menu = currentItemMenuColor;
							 	}
							 	if(UxCBMod.body.hasClass('default-logo-menu-mobile')) {
							 		UxCBMod.body.removeClass('default-logo-menu-mobile');
							 	}
							 	if(UxCBMod.body.hasClass('alt-logo-menu-mobile')) {
							 		UxCBMod.body.removeClass('alt-logo-menu-mobile');
							 	}
							 } else {
							 	if(real_default_logo != _default_logo) {
							 		UxCBMod.body.removeClass(_default_logo).addClass(real_default_logo);
							 	}
							 }
						 }
						 
					}
				});

			},10)

		});
	}

	UxCBMod.fnBeforeAfter = function(beforeAfters) {
		beforeAfters.each(function() {
			let slider = $(this),
				draggerInput = slider.find('input'),
				forImg = slider.find('.fore-img'),
				dragger = slider.find('.slider-dragger'),
				width = slider.find('.before-after-img-in').width();

			slider.css({'--bgSize': width + 'px'})	

			draggerInput.on('input change', (e) => {
				const sliderPos = e.target.value; 
				forImg.css('width', `${sliderPos}%`) 
				dragger.css('left', `calc(${sliderPos}% - 18px)`)
			});
		})

	}
	
	//UxCBMod init
	UxCBMod.fnInit = function(){
		UxCBMod.module = $('.bm-builder > .module');
		
		if(!UxCBMod.module.length){
			if($('.bm-builder > .bm-row').length){
				UxCBMod.module = $('.bm-builder > .bm-row > .module');
			}
		}
		
		UxCBMod.bmTabSlider = UxCBMod.module.find('.bm-tab-slider');
		UxCBMod.carousel = UxCBMod.module.find('.owl-carousel');
		UxCBMod.srolloutEffect = UxCBMod.module.find('.scroll-out-effect');
		UxCBMod.sliderBeforeAfter = UxCBMod.module.find('.before-after-con');
		
		//carousel
		if(UxCBMod.carousel.length){
			UxCBMod.fnCarousel(UxCBMod.carousel);
		}
		
		//bm tab slider
		if(UxCBMod.bmTabSlider.length){
			UxCBMod.fnBMTabSlider(UxCBMod.bmTabSlider);
		}

		//Call slider BeforeAfter
		if (UxCBMod.sliderBeforeAfter.length) { 
			UxCBMod.fnBeforeAfter(UxCBMod.sliderBeforeAfter);
			window.addEventListener('resize', sea_debounce( function(){
				UxCBMod.fnBeforeAfter(UxCBMod.sliderBeforeAfter);
			}, 100));
		}

		//Call sroll out Effect
		if (UxCBMod.srolloutEffect.length) UxCBMod.fnSrolloutEffect(UxCBMod.srolloutEffect);
		
		//module slider arrow
		if($('.module .arrow-is-svg').length){
			$('.module .arrow-is-svg').each(function() {
				var image = $(this);
                var imageSrc = image.attr('src');
				
				$.get(imageSrc, 'html').done(function(result){
					var svg = $(result).find('svg');
					
					image.after(svg);
					image.remove();
				});
            });
		}
		
	};
	
	//document ready
	UxCBMod.doc.ready(function(){
		if(UxCBModGlobal){
			UxCBModGlobal['slider'] = UxCBMod;
		}	
	});
	
	//win load
	UxCBMod.win.on('load',function(){
		UxCBMod.fnInit();
	});
	
	
})(jQuery);