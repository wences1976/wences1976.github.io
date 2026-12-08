//mod -> button

(function($){

    "use strict";
	
	var UxCBMod = [];
	
	//window
	UxCBMod.win = $(window);
	UxCBMod.doc = $(document);
	UxCBMod.body= $('body');
	
	UxCBMod.module = $('.bm-builder > .module');
	
	//fn button hover
	UxCBMod.buttonsHoverImgPosi = function(btnImg){
        let winH = UxCBMod.win.height(),
        	winW = UxCBMod.win.width(),
        	btnImgId = btnImg.data('btnitem'),
            btn = btnImg.siblings('.ux-btn-a-'+btnImgId),
            originPosi;
        if (btn.hasClass('below-btn')){
          originPosi = 'below'
        }
        if (Modernizr.touchevents) {
          btn.attr('href', '');
        }
        let btnoffLeft = btn.offset()['left'],
            btnOffTop = btn.offset()['top'],
            btnImgLeft = btnoffLeft + (btn.outerWidth() / 2 - btnImg.width() / 2),
            isOutScreenBottom = btnImg.offset()['top'] - UxCBMod.win.scrollTop() + btnImg.height() - winH,
            isOutScreenTop = UxCBMod.win.scrollTop() - btnImg.offset()['top'],
            isOutScreenLeft = 0 - btnImg.offset()['left'],
            isOutScreenRight = btnImgLeft + btnImg.width() - winW;

        if (btnImgLeft < 0) { 
          btnImgLeft = btnoffLeft; 
        }
        if (isOutScreenRight > 0) {
          btnImg.css({'right': 0});
        } else {
          btnImg.offset({'left': btnImgLeft});
        }
        if ( isOutScreenBottom > 0 && isOutScreenTop > 0) return;
        if ((btn.hasClass('below-btn') && isOutScreenBottom > 0) || (btn.hasClass('over-btn') && isOutScreenTop > 0)) { 
          btn.toggleClass('below-btn').toggleClass('over-btn'); 
        }
    }
	UxCBMod.fnBtnHover = function(btns){
		btns.each(function(){
            let button = $(this);
            if (button.find('.btn-img-wrap').length) {
              button.find('.btn-img-wrap').each(function(){
                let btnImg = $(this),
                    btnImgId = btnImg.data('btnitem'),
                    btn = btnImg.siblings('.ux-btn-a-'+btnImgId),
                    href = btn.attr('href');

                UxCBMod.buttonsHoverImgPosi(btnImg);
                
                UxCBMod.win.on('scroll resize', sea_throttle(function() {
                  UxCBMod.buttonsHoverImgPosi(btnImg);
                  if (btn.hasClass('bm-hover')) btn.removeClass('bm-hover');
                },300));
                
                btn.on('mouseenter touchstart touchend click', function(e) {
                  if (Modernizr.touchevents && e.type === 'click') {
                    e.preventDefault;
                  } 
                    if (e.type === 'touchstart' || e.type === 'touchend') {
                        if (btn.hasClass('bm-hover')){
                            return;
                        }else{
                      UxCBMod.body.find('.ux-btn').removeClass('bm-hover');
                            btn.addClass('bm-hover');
                        }
                  }

                  if (e.type === 'touchstart' || e.type === 'touchend') {
                    if (href) btn.attr('href', href);
                    return false;
                  }
                  
                })
        	  })//end btn each
        	}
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
		
		UxCBMod.btnsHover = UxCBMod.module.find('.btn-mod-wrap');
		
		//call button hover
		if(UxCBMod.btnsHover.length){
			UxCBMod.fnBtnHover(UxCBMod.btnsHover);
		}

	}
	
	//document ready
	UxCBMod.doc.ready(function(){
		if(UxCBModGlobal){
			UxCBModGlobal['button'] = UxCBMod;
		}
	});
	
	//win load
	UxCBMod.win.on('load', function(a,b,c){
		UxCBMod.fnInit();
		
	});
	
})(jQuery);