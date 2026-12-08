//mod -> grid
//mod -> masonry-grid

(function($){

    "use strict";
	
	var UxCBMod = [];
	
	//window
	UxCBMod.win = $(window);
	UxCBMod.doc = $(document);
	UxCBMod.body= $('body');
	
	UxCBMod.module = $('.bm-builder > .module');
	UxCBMod.isotope = UxCBMod.module.find('.container-masonry'); 
	
	UxCBMod.moduleIsotope = [];
	
	//fn isotope
	UxCBMod.fnIsotope = function(isotopeWrap){
		isotopeWrap.each(function(){
			var _list_wrap = $(this),
				_list = _list_wrap.find('.masonry-list'),
				_listUnique = _list.data('unique');
 
			var layoutMode = 'fitRows',
			 	percentPosition = true;
			if (_list.hasClass('masonry-auto') || _list.hasClass('metro-list')) {
				layoutMode = 'packery';
				percentPosition = false;
			} 

			UxCBModModuleIsotope[_listUnique] =  _list.isotope({
				itemSelector: '.grid-item',
				layoutMode: layoutMode,
				percentPosition: percentPosition,
				stagger: 40,
				hiddenStyle: {
				  opacity: 0
				},
				visibleStyle: {
				  opacity: 1
				}
			});
			   
		});
	}
	
	
	//UxCBMod init
	UxCBMod.fnInit = function(){
		UxCBMod.module = $('.bm-builder > .module');
		if(!UxCBMod.module.length){
			if($('.bm-builder > .bm-row').length){
				UxCBMod.module = $('.bm-builder > .bm-row > .module');
			}
		}
		
		UxCBMod.isotope = UxCBMod.module.find('.container-masonry');
		
		//call isotope (portfolio)
		if(UxCBMod.isotope.length){
			UxCBMod.fnIsotope(UxCBMod.isotope);
		}

	}
	
	//document ready
	UxCBMod.doc.ready(function(){
		if(UxCBModGlobal){
			UxCBModGlobal['grid'] = UxCBMod;
		}
	});
	
	//win load
	UxCBMod.win.on('load', function(a,b,c){
		UxCBMod.fnInit();
		
	});
	
})(jQuery);