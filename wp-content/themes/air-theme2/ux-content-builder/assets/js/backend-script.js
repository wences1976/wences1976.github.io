(function($){

    "use strict";
	
	//document ready
	$(document).ready(function(){
		//page template
		var page_template = $('select[name="ux_theme_meta[theme_meta_page_template]"]');
		if(page_template.length){
			page_template.change(function(){
				switch(page_template.val()){
					case 'none-template':
						if($('button#page-settings').length){
							$('button#page-settings-full').addClass('hidden');
							$('button#page-settings').removeClass('hidden').trigger('click');
						}
					break;
					
					case 'fullscreen-slider-template':
						if($('button#page-settings-full').length){
							$('button#page-settings').addClass('hidden');
							$('button#page-settings-full').removeClass('hidden').trigger('click');
						}
					break;
				}
			});
		}
		
	});
	
	
})(jQuery);