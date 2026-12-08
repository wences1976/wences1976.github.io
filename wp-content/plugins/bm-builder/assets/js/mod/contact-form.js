//mod -> contact-form

(function($){

    "use strict";
	
	var UxCBMod = [];
	
	//window
	UxCBMod.win = $(window);
	UxCBMod.doc = $(document);
	
	//fn contact form
	UxCBMod.fnContactForm = function(){
		UxCBMod.contactform.each(function(){
			
			var form = $(this),
				formMessage = form.find('input.info-tip').data('message'),
				formSending = form.find('input.info-tip').data('sending'),
				privacyPolicy = form.find('input[name=\"idi_privacy_policy\"]'),
				formSubmit = form.find('input[type=\"submit\"]'),
				checkboxitem = form.find('.field-checkbox-item'),
				triggerBtn = form.siblings('.trgger-btn'),
				textRequied = form.find('input.info-tip').data('required'),
				textIvidMail = form.find('input.info-tip').data('invalidemail');
			
			if (privacyPolicy.length){
				privacyPolicy.change(function(){
					if ($(this).is(':checked')){
						if (!checkboxitem.length) {
							formSubmit.removeAttr('disabled');
						} else {
							if (form.find('.checkbox-collection').val()){
								formSubmit.removeAttr('disabled');
							}
						}
					} else {
						formSubmit.attr('disabled','disabled');
					}
				});
			}

			if (triggerBtn.length) {
				triggerBtn.on('click', function(){
					form.parent('.contactform').addClass('show-form');
					return false;
				})
			}

			if (checkboxitem.length) {
				var hiddenInput = form.find('.checkbox-collection'),
					hiddenInputValue = hiddenInput.val(),
					hiddenInputValueArr = hiddenInputValue ? hiddenInputValue.split(',') : [];

				checkboxitem.each(function(){
					var item = $(this),
						itemCheckbox = item.find('[type="checkbox"]'),
						itemValue = item.data('value');

					item.on('change', function(){
						if ( ! itemCheckbox.prop('checked') ) { 
							if ( -1 !== hiddenInputValueArr.indexOf(itemValue) ) {
								hiddenInputValueArr.splice($.inArray(itemValue, hiddenInputValueArr),1);
								if (hiddenInputValueArr.length === 0) {
									formSubmit.attr('disabled','disabled');
								}
							}
						} else {
							if ( -1 === hiddenInputValueArr.indexOf(itemValue) ) {
								hiddenInputValueArr.push(itemValue);
								if (hiddenInputValueArr.length > 0) {
									if (!privacyPolicy.length){
										formSubmit.removeAttr('disabled');
									} else {
										if(privacyPolicy.is(':checked')){
											formSubmit.removeAttr('disabled');
										}
									}
								}
							} 
						}

						hiddenInput.attr('value', hiddenInputValueArr.toString());
					})
				})
			}
	
			form.submit(function() {
				var hasError = false;
				form.find('.requiredField').each(function(){
					const field = $(this), fieldValue = $.trim(field.val());
					if (fieldValue == '' || fieldValue == 'Name*' || fieldValue == 'Email*' || fieldValue == textRequied || fieldValue == textIvidMail){
						field.val(textRequied);
						hasError = true;
					} else if (field.hasClass('email')){
						var emailReg = /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/; 
						if(!emailReg.test(fieldValue)){
							field.val(textIvidMail);
							hasError = true;
						}
					}
				});

				//After verification, print some infos. 
				if(!hasError){	
					if(form.hasClass('single-field')){
						form.find('.idi_send').val(formSending).attr('disabled','disabled');
					}else{	
						form.find('.idi_send').fadeOut('normal', function(){
							form.append('<p class="sending">' + formSending + '</p>');
						});
					}
					var formInput = form.serialize();
					
					$.post(form.attr('action'), formInput, function(){
						form.slideUp("fast", function() {
							if(form.hasClass('single-feild')){
								form.before('<p class="success" style=" text-align:center">' + formMessage + '</p>');
							}else{
								form.before('<p class="success">' + formMessage + '</p>');
								form.find('.sending').fadeOut();
							}
						});
					});
				}
				
				return false;
			});
				
		});//End each
	}
	
	//UxCBMod init
	UxCBMod.fnInit = function(){
		UxCBMod.module = $('.bm-builder > .module');
		if(!UxCBMod.module.length){
			if($('.bm-builder > .bm-row').length){
				UxCBMod.module = $('.bm-builder > .bm-row > .module');
			}
		}
		
		UxCBMod.contactform = UxCBMod.module.find('.contact_form');
		
		//Contact Form
		if(UxCBMod.contactform.length) {
			UxCBMod.fnContactForm();
		}
		
	};
	
	//document ready
	UxCBMod.doc.ready(function(){
		if(UxCBModGlobal){
			UxCBModGlobal['contact-form'] = UxCBMod;
		}
		
		UxCBMod.fnInit();
	});
	
	
})(jQuery);