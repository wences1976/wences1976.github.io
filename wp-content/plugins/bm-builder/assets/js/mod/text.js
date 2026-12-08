//mod -> text

(function($){

    "use strict";
	
	var UxCBMod = [];
	
	//window
	UxCBMod.win = $(window);
	UxCBMod.doc = $(document);
	UxCBMod.body = $('body');
	
	//module text effect
	UxCBMod.fnModuleTextMaskMod = function(){
		UxCBMod.textMaskMod.each(function() {
			var module = $(this).parent().parent();
			var blendWrap = $(this).find('.background-blend');
			var effectMod = $(this).data('effect');
			var video = module.find('.background-video');
			
			switch(effectMod){
				case 'standard-to-mask':
					ScrollTrigger.create({
						trigger: module,
			            start: "top 60%",
			            onEnter: function(){
							blendWrap.addClass('enable-mask').removeClass('disable-mask');
							if(!video.length){
								blendWrap.addClass('enable-mask');
							}
						},
						onLeaveBack: function(){
							blendWrap.removeClass('enable-mask').addClass('disable-mask');
						}
					});
				break;
				
				case 'mask-to-standard':
					ScrollTrigger.create({
						trigger: module,
			            start: "top 60%",
			            onEnter: function(direction){ 
							blendWrap.removeClass('enable-mask').addClass('disable-mask');
						},
						onLeaveBack: function(){
							blendWrap.removeClass('disable-mask');
							if(!video.length){
								blendWrap.addClass('enable-mask');
							}
						}
					});
				break;
			}
		});
	}
	
	//Text module backgroud image clip
	UxCBMod.fnTextBgimgClip = function(textBgimgClip){
		textBgimgClip.each(function(){
			var textclip = $(this);
			var textclipDeepest = textclip.children(),
				textclipNext = textclipDeepest;
			while (textclipNext.length) {
			    textclipDeepest = textclipNext;
			    textclipNext = textclipNext.children();
			}
			if(!textclipNext.is('br')){
				if(!textclipDeepest.hasClass('text-clip-style')) {
					textclipDeepest.addClass('text-clip-style');
				}
			}
		});
	}
	//Set a width for Big number, or Text module will jitter during animation
	UxCBMod.fnBignumberSize = function(bignumbers){
		bignumbers.each(function(){
			let bignumberMain = $(this).find('.big-number-main'),
				bignumberSub =  $(this).find('.big-number-sub'),
				bignumberW = bignumberMain.width();
			if (bignumberSub.length) {
				bignumberW += bignumberSub.outerWidth(true);
			}
			$(this).css({'width': bignumberW + 'px'});
		})
	}

	// TextMarquee
	UxCBMod.fnTextMarquee = function(marqurees) {
		marqurees.each(function() {
			let item = $(this),
				itemIn = item.find('.sea-marquee-in'),
				itemInHtml = itemIn.html();
			if (itemInHtml) { // InnerHtml repeat x 4
				itemInHtml += itemInHtml;
				itemInHtml += itemInHtml;
				itemIn.html(itemInHtml)
			}
		})
	}

	//function Maquee2 effect
    UxCBMod.fnMaqueeB = function(Texts){
        gsap.registerPlugin(ScrollTrigger);
        Texts.each(function(){
            let text = $(this),
                textLine1 = text.find('.text-line1'),
                textLine2 = text.find('.text-line2')
            let tl = gsap.timeline({ 
                scrollTrigger: {
                    trigger: text, 
                    scrub:  true,
                    start: 'top bottom',
                    end: 'bottom top', 
                }
            });
            tl.to(
                textLine1, {x: () => UxCBMod.win.width() * -1, duration: .3}
            ).to(
                textLine2, {x: () => UxCBMod.win.width(), duration: .3}, 0
            )
        })
    }

	//Copy link
	UxCBMod.fnTextCopy = (items) => {
		let tipText = 'Copied!';
		if (window.seaCopyTipText) tipText = window.seaCopyTipText;		
		items.each(function(){
			const item = $(this)
			item.on('click', (e) => { 
				navigator.clipboard.writeText(item.attr('href'));
				UxCBMod.body.append('<span class="tip-copied">' + tipText + '</span>');
				let t = setTimeout(()=>{
					UxCBMod.body.find('.tip-copied').remove();
				},1900)
				e.preventDefault(); 
				return false;
			});
		})
	}

	//Image in Text size 
	UxCBMod.fnImgInText = (items) => {
		items.each(function(){
			const item = $(this),
				  m = item.data('img_m_size'),
				  t = item.data('img_t_size')
			if (m) item.css({'--imgintext-width-m':m+'px'})
			if (t) item.css({'--imgintext-width-t':t+'px'})
		})
	}

	//Fill color while page scroll
	UxCBMod.textFillColor = (items) => {
		items.each(function(){
			const item = $(this), 
			fillColorTl = gsap.timeline({ 
		      	scrollTrigger: {
		          trigger: item, 
		          scrub:  true,
		          start: 'bottom 95%',
		          end: 'top 0%',
		          onLeaveBack:()=>{
		          	console.log('back')
		          },
		          // markers:true 
		      }
		  	});
		  	fillColorTl.to(item,{'background-position':'0% 100%'})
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
		
		UxCBMod.textMaskMod = UxCBMod.module.find('[data-effect]');
		UxCBMod.textBgimgClip = UxCBMod.module.find('.bm-text-bgimg-mask');
		UxCBMod.textBigNumber = UxCBMod.module.find('.big-number');
		UxCBMod.textMarquee = UxCBMod.module.find('.sea-marquee');
		UxCBMod.textMarqueeB = UxCBMod.module.find('.marquee-b');
		UxCBMod.textEnableCopy = UxCBMod.module.find('.sea-enable-copy');
		UxCBMod.imgInText = UxCBMod.module.find('.img-in-text')
		UxCBMod.fillColor = UxCBMod.module.find('.fill-color-scroll')

		//Call Fill color while page scroll
		if (UxCBMod.fillColor) UxCBMod.textFillColor(UxCBMod.fillColor);

		if (UxCBMod.imgInText) UxCBMod.fnImgInText(UxCBMod.imgInText);
		
		if(UxCBMod.textMaskMod.length) UxCBMod.fnModuleTextMaskMod();
		
		//text module background image clip
		if(UxCBMod.textBgimgClip.length) UxCBMod.fnTextBgimgClip(UxCBMod.textBgimgClip);

		//Set a width for Big number - call
		if (UxCBMod.textBigNumber.length) UxCBMod.fnBignumberSize(UxCBMod.textBigNumber);

		//Call Marquee 
		if (UxCBMod.textMarquee.length) UxCBMod.fnTextMarquee(UxCBMod.textMarquee);
		if (UxCBMod.textMarqueeB.length) UxCBMod.fnMaqueeB(UxCBMod.textMarqueeB);


		//Call copy link
		if (UxCBMod.textEnableCopy.length) UxCBMod.fnTextCopy(UxCBMod.textEnableCopy);
	};
	
	//document ready
	UxCBMod.doc.ready(function(){
		if(UxCBModGlobal){
			UxCBModGlobal['text'] = UxCBMod;
		}
	});
	
	//win load
	UxCBMod.win.on('load',function(){
		UxCBMod.fnInit();
	});
	
	//Set a width for Big number - call resize
	UxCBMod.win.on('resize', sea_debounce( function(){
		if (UxCBMod.textBigNumber.length){
			UxCBMod.fnBignumberSize(UxCBMod.textBigNumber)
		}
	}, 100));
	
	
})(jQuery);