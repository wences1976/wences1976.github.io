(function($){

	 "use strict"; 
	
	//theme control
	function airtheme_theme_switch_control(){
		$('.theme-option-item[data-super]').each(function(){
			var _this = $(this);
			var _this_name = _this.data('super');
			var _this_value = _this.data('supervalue');
			var _this_select = $('[data-class=\"' + _this_name +'\"]');
			var _this_select_val = _this_select.data('value'); 
			
			_this.hide().attr('data-display', 'hide'); 
			if(String(_this_value).indexOf(String(_this_select_val)) != '-1'){
				_this.show().attr('data-display', 'show');
			}
		});
		
		//gallery setting hide
		var ux_pb_switch = $('[name="ux-pb-switch"]');
		if(ux_pb_switch.length){
			var gallery_template = $('.theme_meta_gallery_template');
			var gallery_container = $('.theme-option-item[data-super="theme_meta_gallery_template"]');
			var gallery_pagebuilder = $('[data-super="theme_meta_gallery_template"][data-supervalue="pagebuilder"]');
			
			if(ux_pb_switch.val() == 'pagebuilder'){
				gallery_container.hide(); gallery_template.hide(); gallery_pagebuilder.show();
			}
		}
		
		$('.theme-option-item [data-name]').each(function(){
			var _this = $(this);
			var _this_name = _this.data('name');
			var _this_value = _this.data('value');
			var _this_parents = _this.parents('.theme-option-item');
			var _this_select = $('[data-class=\"' + _this_name +'\"]');
			var _this_select_val = _this_select.data('value');
			var _this_select_parents = _this_select.parents('[data-name]');
			
			if(_this_parents.is('.theme-option-item-do-action')){
				_this_select = _this_parents.find('[data-class=\"' + _this_name +'\"]');
				_this_select_val = _this_select.data('value');
				_this_select_parents = _this_select.parents('[data-name]');
			}
			
			_this.hide();
			if(String(_this_value).indexOf(String(_this_select_val)) != '-1'){
				_this.show();
			}
			
			if(_this_select_parents.length > 0){
				var _parents_name = _this_select_parents.data('name');
				var _parents_value = _this_select_parents.data('value');
				var _parents_select = $('[data-class=\"' + _parents_name +'\"]');
				var _parents_select_val = _parents_select.data('value');
				
				if(String(_parents_value).indexOf(String(_parents_select_val)) != '-1'){
					_this.show();
					if(String(_this_value).indexOf(String(_this_select_val)) != '-1'){
						_this.show();
					}else{
						_this.hide();
					}
					airtheme_theme_switch_children(_parents_name, 'true');
				}else{
					_this.hide();
					airtheme_theme_switch_children(_parents_name, 'false');
				}
			}
		});
	}


	//theme switch children
	function airtheme_theme_switch_children(_this_name, _switch){
		$('.theme-option-item [data-name=\"' + _this_name + '\"]').each(function(index, element){
			var _this = $(this);
			var _this_select = _this.find('[name*=\"ux_theme_meta\"]');
			var _this_select_name, _this_children, _this_select_val = 'false';
			
			if(_this_select.length){
				_this_select_name = _this_select.attr('name').replace('ux_theme_meta[', '');
				_this_select_name = _this_select_name.replace(']', '');
				_this_select_name = _this_select_name.replace('[]', '');
				if(_this_select.val()){
					_this_select_val = _this_select.val().replace(/\"/g,"'");
				}
				_this_children = $('.theme-option-item [data-name=\"' + _this_select_name + '\"][data-value=\"' + _this_select_val + '\"]');
				
				if(_switch == 'true'){
					_this_children.fadeIn();
				}else{
					_this_children.fadeOut();
				}
			}
		});
	}
		
	$(document).ready(function(){
		//meta box tools
		$('.ux-theme-meta-box-tools > button').each(function(index, element) {
	        var _this = $(this);
	        var _thisID = _this.attr('id');
			var _tools = $('.ux-theme-meta-box-tools');
			var _sidebar = $('.ux-theme-meta-box-sidebar');
			
			_thisID = _thisID.replace('ux-theme-meta-options-', '');
			_this.on('click', function(){
				_sidebar.find('> [id]').addClass('hidden');
				_sidebar.find('> #' +_thisID).removeClass('hidden');
				
				_tools.find('button').removeClass('active');
				_this.addClass('active');
			});
	    });
		
		//page template
		var page_template = $('select[name="ux_theme_meta[theme_meta_page_template]"]');
		if(page_template.length){
			page_template.on('change', function(){
				switch(page_template.val()){
					case 'none-template':
						if($('button#ux-theme-meta-options-page-settings').length){
							$('button#ux-theme-meta-options-page-settings-full').addClass('hidden');
							$('button#ux-theme-meta-options-page-settings').removeClass('hidden').trigger('click');
						}
					break;
					
					case 'fullscreen-slider-template':
						if($('button#ux-theme-meta-options-page-settings-full').length){
							$('button#ux-theme-meta-options-page-settings').addClass('hidden');
							$('button#ux-theme-meta-options-page-settings-full').removeClass('hidden').trigger('click');
						}
					break;
				}
			});
		}
		
		//theme switch color
		$('.switch-color').each(function(index, element){
	        var _this = $(this);
			var _this_parents = _this.parents('[data-scheme]');
			var _this_scheme_name = _this_parents.data('scheme');
			
			_this.minicolors({
				theme: 'bootstrap',
				letterCase: 'uppercase',
				changeDelay: 200,
				change: function(hex, opacity) {
					var _scheme = $('.ux-theme-color-scheme');
					var _scheme_active = _scheme.find('.active');
					var _scheme_color = _scheme_active.find('[data-name=\"' + _this_scheme_name + '\"]');
					var _scheme_selected = _scheme_active.find('.selected');
					var _scheme_triangle = _scheme_active.find('.triangle');
					
					if(_this_scheme_name == 'scheme_theme_main_color'){
						_scheme_selected.css({'border-color': hex});
						_scheme_triangle.css({'border-bottom-color': hex});
					}
					
					if(_this_scheme_name == 'scheme_page_bg_color'){
						_scheme_active.css({'background-color': hex});
					}
					
					_scheme_color.val(hex);
					
				}
			});
	    });
		
		//theme select images
		$('.ux-theme-select-images').each(function(index, element){
	        var _this = $(this);
			var _this_name = _this.data('name');
			var _this_content = _this.parent().next('.theme-option-select-images-content').find('.nav');
			var _this_html = '';
			
			_this_content.sortable();
			_this.on('click', function(){
				var frame = wp.media({
					title : 'Insert Media',
					multiple : true,
					library : { type : 'image'},
					button : { text : 'Insert' }
				});
				
				frame.on('select',function() {
					
					attachments = frame.state().get('selection').toJSON();
					
					for(var i=0; i<attachments.length; i++){
						var id = attachments[i]['id'];
						var thumbnail = attachments[i]['url'];
						
						_this_html += '<li><img src="' + thumbnail + '" /><input type="hidden" name="ux_theme_option[' + _this_name + '][]" value="' + id + '"/><span class="glyphicon glyphicon-remove"></span></li>';
						
					}
					_this_content.append(_this_html);
					
					$('.theme-option-select-images-content .nav > li').each(function(){
						$(this).delegate('.glyphicon', 'click', function(){
							$(this).parent().remove();
						});
					});
				});
					
				frame.open();
				
			});
			
			_this_content.find('> li').each(function(){
	            $(this).delegate('.glyphicon', 'click', function(){
					$(this).parent().remove();
				});
	        });
	    });
		
		//theme scheme color
		$('.ux-theme-color-scheme').each(function(index, element){
			var _this = $(this);
			var _this_item = _this.find('.scheme-item');
			var _this_parents = _this.parents('#options-schemes');
			
			_this.delegate('.scheme-item', 'click', function(){
				var _item = $(this);
				var _item_scheme = _item.find('[name]');
				var _item_id = _item.data('scheme-id');
				
				_this_item.removeClass('active');
				$(this).addClass('active');
				
				_this.next('input:hidden').val(_item_id);
				
				_item_scheme.each(function(){
					var _scheme = $(this);
					var _scheme_name = _scheme.attr('data-name');
	                var _scheme_color = _scheme.val();
					
					var _target = _this_parents.find('[data-scheme=\"' + _scheme_name + '\"]');
					var _target_color = _target.find('.switch-color');
					var _target_swatch_color = _target.find('.minicolors-swatch-color');
					var _target_picker = _target.find('.minicolors-picker');
					
					_target_color.val(_scheme_color);
					_target_swatch_color.css({'background-color': _scheme_color});
					_target_picker.css({left:0, top:0});
	            });
			});
	    });
		
		//theme remove color
		$('.ux-theme-remove-color').each(function(index, element){
			var _this = $(this);
			var _this_switch = _this.parents('.ux-theme-switch-color');
			var _this_color = _this_switch.find('.switch-color');
			var _this_swatch_color = _this_switch.find('.minicolors-swatch-color');
			var _this_picker = _this_switch.find('.minicolors-picker');
			_this.on('click', function(){
				_this_color.val(null);
				_this_swatch_color.removeAttr('style');
				_this_picker.css({left:0, top:0});
			})
	    });
		
		//theme new social medias event
		$('.ux-theme-new-social-medias').each(function(){
	        var _social_medias = $(this).find('.ux-theme-social-medias');
			
			_social_medias.each(function(index, element){
				var _this = $(this);
				var _this_parents = _this.parent();
				var _this_add = _this.find('.social-medias-add');
				var _this_remove = _this.find('.social-medias-remove');
				var _this_select_icon = _this.find('.new-media-col-select-icon button');
				var _this_icon = _this.find('.new-media-col-icon');
				var _this_last, _this_clone;
				
				_this_add.on('click', function(){
					_this_parents = _this.parents('.ux-theme-new-social-medias');
					_this_last = _this_parents.find('.ux-theme-social-medias:last');
					_this_last_rel = Number(_this_last.attr('rel'));
					_this_clone = _this_last.clone();
					_this_clone_rel = _this_last_rel + 1;
					_this_last.after(_this_clone);
					_this_clone.attr('rel', _this_clone_rel);
					_this_clone.find('.social-medias-add').parent().addClass('hidden');
					_this_clone.find('.social-medias-remove').parent().removeClass('hidden').css({'right': '40px'});
					_this_clone.find('.social-medias-remove').on('click', function(){
						$(this).parents('.ux-theme-social-medias').remove();
					});
					_this_clone.find('.new-media-col-icon').on('click', function(){
						$(this).find('.icon-content').html('');
						$(this).find('input').val('');
					});
					
					airtheme_theme_col_select_icon(_this_clone.find('.new-media-col-select-icon button'));
				});
				
				_this_remove.on('click', function(){
					$(this).parent().removeClass('hidden').parents('.ux-theme-social-medias').remove();
				});
				
				_this_icon.on('click', function(){
					$(this).find('.icon-content').html('');
					$(this).find('input').val('');
				});
				
				airtheme_theme_col_select_icon(_this_select_icon);
				
			});
	    });
		
		function airtheme_theme_col_select_icon(el){
			el.on('click', function(){
				var _this_title = $(this).data('title');
				var _this_rel = $(this).parent().parent().attr('rel');
				var _this_parents = $(this).parents('.ux-theme-new-social-medias');
				var _this_type = '';
				$('#ux-theme-modal-title').text(_this_title);
				
				if(_this_parents.is('.ux-widget-social-network-icons')){
					_this_type = $(this).parents('.widget').attr('id');
				}
				
				$('#ux-theme-modal-body').html('');
				$('#ux-theme-modal').modal('show');
				$('#ux-theme-modal .modal-footer').hide();
				
				jQuery.post(ajaxurl, {
					'action': 'airtheme_theme_option_select_icons',
					'i': _this_rel,
					'type': _this_type
				}).done(function(content){
					$('#ux-theme-modal-body').html(content);
					
					$('#ux-theme-modal-body .ux-theme-option-select-icons').each(function(){
						var _this = $(this);
						var _this_select = _this.find('select');
						var _this_icon = _this.find('a');
						var _this_input = _this.find('#ux-theme-option-icons-input');
						var _this_rel = $('#ux-theme-social-medias-rel').val();
						var _this_type = _this.data('type');
						
						if(_this_type){
							var _target = $('#' +_this_type).find('.ux-theme-social-medias[rel=' + _this_rel + ']');
						}else{
							var _target = $('.ux-theme-social-medias[rel=' + _this_rel + ']');
						}
						
						var _target_icon = _target.find('.new-media-col-icon');
						
						_this_select.on('change', function(){
							var _select_val = $(this).val();
							_this_icon.each(function(){
								if($(this).hasClass(_select_val)){
									$(this).fadeIn();
								}else{
									$(this).hide();
								}
							});
						});
						
						_this_icon.on('click' ,function(){
							if($(this).is('.fontawesome')){
								var _icon = $(this).find('i');
								var _icon_val = _icon.attr('class');
								var _icon_type = 'fontawesome';
							}else{
								var _icon = $(this).find('img');
								var _icon_val = _icon.attr('src');
								var _icon_type = 'user';
							}
							
							_target_icon.find('.icon-content').html(_icon);
							_target_icon.find('.icon-content').next().val(_icon_val);
							_target_icon.find('.icon-content').next().next().val(_icon_type);
							$('#ux-theme-modal').modal('hide');
							return false;
						});
					});
				});
			});
		}
		
		//theme social medias event
		$('.ux-theme-social-medias-lists').each(function(index, element){
	        var _social_medias = $(this).find('.ux-theme-social-medias');
			
			_social_medias.each(function(index, element){
				var _this = $(this);
				var _this_parents = _this.parents('.ux-theme-social-medias-lists');
				var _this_add = _this.find('.social-medias-add');
				var _this_remove = _this.find('.social-medias-remove');
				var _this_last, _this_clone;
				
				_this_add.on('click', function(){
					_this_parents = _this.parents('.ux-theme-social-medias-lists');
					_this_last = _this_parents.find('.ux-theme-social-medias:last');
					_this_clone = _this_last.clone();
					_this_last.after(_this_clone);
					_this_clone.find('.social-medias-add').addClass('hidden');
					_this_clone.find('.social-medias-remove').removeClass('hidden').on('click', function(){
						$(this).parents('.ux-theme-social-medias').remove();
					});
				});
				
				_this_remove.on('click', function(){
					$(this).removeClass('hidden').parents('.ux-theme-social-medias').remove();
				});
			});
	    });
		
		airtheme_theme_switch_control();
		
		//theme option select change control
		$('select[name*=\"ux_theme_option\"]').each(function(){
	        var _this = $(this);
			var _this_name = _this.attr('name');
			var _this_control, _super_control;
			
			_this_name = _this_name.replace('ux_theme_option[', '');
			_this_name = _this_name.replace(']', '');
			_this_name = _this_name.replace('[]', '');
			
			_this.on('change', function(){
				var _this_value = $(this).val();
				
			});
	    }); 
		
		//theme select change control 
		$('select[name*=\"ux_theme_meta\"]').each(function(){
	        var _this = $(this);
			var _this_name = _this.attr('name');
			var _this_control, _super_control;
			
			_this_name = _this_name.replace('ux_theme_meta[', '');
			_this_name = _this_name.replace(']', '');
			_this_name = _this_name.replace('[]', '');
			_this_control = $('.theme-option-item [data-name=\"' + _this_name + '\"]');
			_super_control = $('.theme-option-item[data-super=\"' + _this_name + '\"]');
			
			_this.on('change', function(){
				var _this_value = $(this).val();
				
				if(_super_control.length){
					_super_control.each(function(){
						var _super = $(this);
						var _super_val = _super.attr('data-supervalue');
						if(String(_super_val).indexOf(String(_this_value)) != '-1'){
							_super.show().attr('data-display', 'show');
						}else{
							_super.hide().attr('data-display', 'hide');
						}
					});
				}
				
				_this_control.each(function(){
					var _control_value = $(this).attr('data-value');
					if(String(_control_value).indexOf(String(_this_value)) != '-1'){
						$(this).show();
					}else{
						$(this).hide();
					}
				});
			});
	    });
		
		//theme switch
		$('.make-switch').on('switch-change', function(e, data){
			var _this = $(this);
			var _this_name = _this.find('[name]').attr('data-class');
			var _this_children = _this.children();
			var _this_input = _this.find('input[type=\"hidden\"]');
			var _this_control = $('.theme-option-item [data-name=\"' + _this_name + '\"]');
			var _super_control = $('.theme-option-item[data-super=\"' + _this_name + '\"]');
			var _this_val;
			
			if(_this_children.is('.switch-on')){
				_this_val = 'true';
				//_this_control.fadeIn();
				_this_input.removeData('value');
				_this_input.val('true').attr('data-value', 'true');
				//airtheme_theme_switch_children(_this_name, 'true');
			}else if(_this_children.is('.switch-off')){
				_this_val = 'false';
				//_this_control.fadeOut();
				_this_input.removeData('value');
				_this_input.val('false').attr('data-value', 'false');
				//airtheme_theme_switch_children(_this_name, 'false');
			}
			
			if(_super_control.length){
				_super_control.each(function(){
					var _super = $(this);
					var _super_val = _super.attr('data-supervalue');
					if(String(_super_val).indexOf(String(_this_val)) != '-1'){
						_super.show().attr('data-display', 'show');
					}else{
						_super.hide().attr('data-display', 'hide');
					}
				});
			}
			
			_this_control.each(function(){
	            var _control = $(this);
				var _control_val = _control.attr('data-value');
				if(_control_val == _this_val){
					_control.show();
				}else{
					_control.hide();
				}
	        });
			
			airtheme_theme_switch_children(_this_name, _this_val);
			
			
		});
		
		//theme checkbox
		$('.make-checkbox').each(function(index, element){
	        var _this = $(this);
			var _this_input = _this.next('input');
			
			if(_this_input.val() == 'true'){
				_this.attr('checked', 'checked');
			}else{
				_this.removeAttr('checked');
			}
			
			_this.on('click', function(){
				if(_this.is(':checked')){ _this_input.val(true); }else{ _this_input.val(false); }
			});
	    });
		
		//theme upload image
		$('.theme-option-upload').each(function(index, element){
	        var _this = $(this);
			var _this_input = _this.find('[name]');
			
			_this.delegate('.ux-theme-upload-image', 'click', function(){
				var _this_title = $(this).data('title');
				var frame = wp.media({
					title : _this_title,
					multiple : false,
					library : { type : 'image'},
					button : { text : 'Insert' }
				});
				
				frame.on('select',function() {
						
					first = frame.state().get('selection').first().toJSON();
					attachments = frame.state().get('selection').toJSON();

					_this_input.val(first['url']);
				});
				
				frame.open();
			});
			
			_this.delegate('.ux-theme-remove-image', 'click', function(){
				_this_input.val('');
			});
	    });
		
		//theme form submit
		$('#ux-theme-option-form [type=\"submit\"]').on('click', function(event){
			$(this).text($(this).data('loading'));
		});
		
		//theme button
		$('[data-ux-button]').each(function(index, element){
	        var _this = $(this);
			var _this_type = _this.data('ux-button');
			var _this_url = _this.data('url');
			var _this_xml = _this.data('xml');
			var _this_notice = _this.data('notice');
			var _this_attachments = _this.data('attachments');
			var _this_wpnonce = _this.parent().find('[name=\"_wpnonce\"]').val();
			var _this_http_referer = _this.parent().find('[name=\"_wp_http_referer\"]').val();
			var _generate_content = $('#generate-thumbs-content');
			
			_this.on('click', function(){
				switch(_this_type){
					case 'font-synchronous':
						_this.button('loading');
						
						jQuery.post(ajaxurl, {
							'action':'airtheme_theme_option_googlefont'
						}).done(function(content){
							if(content == 'success'){
								_this.text('Updating accomplished');
								_this.removeClass('btn-primary').addClass('btn-success');
								_this.button('reset');
								_this.unbind('click');
							}else if(content == 'error'){
								_this.text('Failed,try again please.');
								setTimeout(function(){
									_this.button('reset');
								}, 10000);
							}
						});
					break;
					
					case 'import-demo-data':
						$('#ux-theme-modal-body').html('<blockquote class="ux-theme-modal-notice">' + _this_notice + '</blockquote>');
						$('#ux-theme-modal-title').text(_this.text());
						$('#ux-theme-modal').modal('show');
						$('#ux-theme-modal .modal-footer').show().find('button').each(function(){
							if($(this).is('.ux-theme-modal-agree') || $(this).is('.btn-default')){
								$(this).show();
							}else{
								$(this).hide();
							}
						});
						
						_this_xml = $('select[data-class=\"theme_meta_demo_site\"]').val();
						
						airtheme_theme_modal_agree({
							'action'            : 'airtheme_theme_import_ajax',
							'xml'               : _this_xml,
							'fetch_attachments' : 0,
							'_wpnonce'          : _this_wpnonce,
							'_wp_http_referer'  : _this_http_referer
						}, _this);
					break; 
					
					default:
						window.location.href = _this_url;
					break;
				}
			});
	    });
		
		//import demo data agree
		function airtheme_theme_modal_agree(data, _this){
			$('.ux-theme-modal-agree').on('click', function(){
				$('#ux-theme-modal').modal('hide');
				
				_this.button('loading');
				
				jQuery.post(ajaxurl, data).done(function(content){
					var wpbody_content = $(content);
					
					if(wpbody_content.find('a[data-success]').length){
						_this.removeClass('btn-info').addClass('btn-success');
						_this.button('reset');
						_this.unbind('click');
						_this.text("Successfully imported!");
						airtheme_theme_process_demo_images();
					}else{
						_this.removeClass('btn-info').addClass('btn-danger'); 
						_this.text("Not successfully!");
						setTimeout(function(){
							_this.button('reset');
							_this.removeClass('btn-danger').addClass('btn-info');
							_this.text("Import Demo Data");
						}, 10000);
					}
				});
			});
		}
		
		//import demo data process images
		function airtheme_theme_process_demo_images(){
			jQuery.post(ajaxurl, {
				'action' : 'airtheme_theme_process_demo_images_ajax'
			});
		}
		
		//theme modal hidden event
		$('#ux-theme-modal').on('hidden.bs.modal', function(){
			$('#ux-theme-modal-body').html('');
			$('#ux-theme-modal .modal-footer').find('button').each(function(){
				var _this_label = $(this).data('label');
				
				$(this).text(_this_label);
				if($(this).is('.ux-theme-modal-agree')){
					$(this).hide();
				}else{
					$(this).show();
				}
	        });
		});
		
		//Hide a container when Pb is enabled
		function enabled_pd_hide_container(key){
			var gallery_setting = $('#option_gallery-setting');
			var gallery_template = $('.theme_meta_gallery_template');
			var gallery_container = $('.theme-option-item[data-super="theme_meta_gallery_template"]');
			
			switch(key){
				case 'on':
					gallery_setting.hide(); gallery_container.hide(); gallery_template.hide();
				break;
				
				case 'off':
					gallery_setting.show(); gallery_template.show();
					gallery_container.each(function(){
						if($(this).attr('data-display') == 'show'){
							$(this).show();
						}
	                });
				break;
			}
		}
		
		//restore defaults
		$('.restore_defaults').on('click', function(){
			var _this = $(this);
			var _this_notice = _this.data('notice');
			
			if(confirm(_this_notice)){
				$(this).text('Restoring...');
				jQuery.post(ajaxurl, {
					'action': 'airtheme_theme_option_restore'
				}).done(function(content){
					if(content == 'success'){
						window.location.href="admin.php?page=theme-option&message=restore"
					}
				});
			}
		});

		var theme_meta_sidebar_widgets = $('select[data-class=\"theme_meta_sidebar_widgets\"]');
		var theme_meta_sidebar = $('input[data-class=\"theme_meta_sidebar\"]');
		
		if(theme_meta_sidebar.length){
			if(theme_meta_sidebar.val() == 'without-sidebar' || theme_meta_sidebar.val() == 'none'){
				theme_meta_sidebar_widgets.hide();
			}
		}
			
		//theme image select
		$('.ux-theme-image-select').each(function(index, element){
			var _this = $(this);
			var _this_input = _this.find('[type=\"hidden\"]');
			var _this_name = _this.find('[name]').attr('data-class');
			var _this_control = $('.theme-option-item [data-name=\"' + _this_name + '\"]');
			
			_this.delegate('li > a', 'click', function(){
				var _active_val = $(this).attr('class');
				_this.find('li').removeClass('active');
				$(this).parent('li').addClass('active');
				_this_input.val(_active_val);
				
				if(_this_name == 'theme_meta_sidebar'){
					if(_active_val == 'without-sidebar'){
						theme_meta_sidebar_widgets.hide();
					}else{
						theme_meta_sidebar_widgets.show();
					}
				}
				
				_this_control.each(function(){
	                if($(this).data('value') == _active_val){
						$(this).fadeIn();
					}else{
						$(this).hide();
					}
	            });
				
				return false;
			});
		});
		
		//theme color select
		$('.ux-theme-color').each(function(){
	        var _this = $(this);
			var _this_buttons = _this.find('button');
			var _this_input = _this.next('input:hidden');
			
			_this.delegate('button', 'click', function(){
				var _this_button = $(this);
				var _this_button_val = _this_button.data('value');
				_this_buttons.find('span').hide();
				_this_button.find('span').fadeIn();
				_this_input.val(_this_button_val);
			});
			
			_this_buttons.each(function(){
	            var _this_button = $(this);
				var _this_button_val = _this_button.data('value');
				if(_this_button_val == _this_input.val()){
					_this_button.find('span').show();
				}
	        });
	    });
		
		//theme checkbox group
		$('.ux-theme-checkbox-group').each(function(){
	        var _this = $(this);
			var _this_checkbox = _this.find('[type=\"checkbox\"]');
			
			_this_checkbox.iCheck({
				checkboxClass: 'icheckbox_square-blue',
				radioClass: 'iradio_square-blue',
				increaseArea: '20%' // optional
			});
			
			if(_this.find('.more-categories').length){
				_this.find('.more-categories').on('click', function(){
					var _this_button = $(this);
					var _this_group = $(this).parents('.ux-theme-checkbox-group');
					var _this_checkbox = _this_group.find('[type=\"checkbox\"]');
					var _this_parent = $(this).parent();
					var _exclude = 'all';
					var _taxonomy = $(this).data('taxonomy');
					var _count = $(this).data('count');
					var _value = $(this).data('value');
					var _name = '';
					
					if(_this_checkbox.length){
						var _exclude = [];
						_this_checkbox.each(function(){
							_name = $(this).attr('name');
							_exclude.push($(this).val());
						});
					}
					
					jQuery.post(ajaxurl, {
						'action': 'airtheme_theme_option_process_more_categories',
						'taxonomy': _taxonomy,
						'exclude': _exclude,
						'name': _name,
						'value': _value
					}).done(function(result){
						var _content = $(result);
						var _checkbox = _content.find('[type=\"checkbox\"]');
			
						_checkbox.iCheck({
							checkboxClass: 'icheckbox_square-blue',
							radioClass: 'iradio_square-blue',
							increaseArea: '20%' // optional
						});
						_this_parent.before(_content);
						if(_this_group.find('[type=\"checkbox\"]').length >= Number(_count)){
							_this_button.addClass('hidden');
						}
					});
				});
			}
			
	    });
		
		//theme gallery select images
		$('.ux-theme-gallery-select-images').on('click', function(){
			var _this = $(this);
			var _select_name = _this.data('gallery-name');
			var _gallery_select = $('.ux-theme-gallery-select');
			var _thumbnail_id, _thumbnail_image, _thumbnail_thumb;
			var _new_item = '';
			
			var frame = wp.media({
				title : 'Select Images',
				multiple : true,
				library : { type : 'image'},
				button : { text : 'Insert' }
			});
			
			frame.on('select',function() {
				
				var attachments = frame.state().get('selection').toJSON();
				
				for(var i=0; i<attachments.length; i++){
					_thumbnail_id = attachments[i]['id'];
					_thumbnail_image = attachments[i]['url'];
					
					if(attachments[i].sizes.thumbnail){
						_thumbnail_thumb = attachments[i].sizes.thumbnail.url;
					}else{
						_thumbnail_thumb = attachments[i].sizes.full.url;
					}
					
					_new_item += '<li><button type="button" class="btn btn-danger btn-xs"><span class="glyphicon glyphicon-remove"></span></button><a href="#" class="thumbnail"><span class="border"></span><img src="' + _thumbnail_thumb + '" /></a><input type="hidden" name="ux_theme_meta[' +_select_name+ '][]" value="' + _thumbnail_id + '" /></li>';
					
				}
				
				_gallery_select.find('.nav').append(_new_item);
				
				airtheme_theme_gallery_select();
			});
				
			frame.open();
		});
		
		//theme gallery select
		function airtheme_theme_gallery_select(){
			$('.ux-theme-gallery-select .nav li').each(function(index){
				var _this = $(this);
				var _this_img = _this.find('img');
				var _this_thumbnail = _this.find('.thumbnail');
				var _this_parent = _this.parent('.nav');
				var _this_parents = _this.parents('.ux-theme-gallery-select');
				
				var _this_num = Number(index + 1);
				var _this_width = Number(_this.width());
				var _this_height = _this_width * 0.65;
				var _this_img_width = Number(_this_img.width());
				var _this_img_height = Number(_this_img.height());
				var _this_parent_width = Number(_this_parent.width());
				
				_this.delegate('button', 'click', function(){
					_this.fadeOut(function(){
						_this.remove();
						airtheme_theme_gallery_select();
					});
				});
				
				_this_thumbnail.on('click', function(){return false});
				
				_this_parent.sortable({
					change: function(){
						airtheme_theme_gallery_select();
					},
					stop: function(){
						airtheme_theme_gallery_select();
					}
				});
			});
		}
		airtheme_theme_gallery_select();
		
		//theme post formats select function
		function airtheme_theme_post_formats_select(_this_key, event){
			$('.ux-theme-meta-box').each(function(){
				var _this = $(this);
				var _this_format = _this.data('format');
				var _this_children = _this.find('[data-format]');
				var _this_children_format;
				
				if(_this_format){
					if(_this_format == _this_key){
						_this.show();
					}else{
						_this.hide();
					}
				}
				
				var ux_pb_switch = $('[name="ux-pb-switch"]');
				if(ux_pb_switch.length){
					if(ux_pb_switch.val() == 'pagebuilder' && _this.is('#option_gallery-setting')){
						_this.hide();
					}
				}
				
				_this_children.each(function(){
	                _this_children_format = $(this).data('format');
					
					if(_this_children_format == _this_key){
						$(this).fadeIn();
					}else{
						$(this).fadeOut();
					}
					
					airtheme_theme_switch_control();
	            });

			});
		}
		
		//theme post formats select
		$('#post-formats-select [type=\"radio\"]').each(function(index, element){
	        var _this = $(this);
			var _this_id = _this.attr('id');
			var _this_parents = _this.parents('#post-formats-select');
			var _this_key;
			
			_this_key = _this_id.replace('post-format-', '');
			if(_this.is(':checked')){
				airtheme_theme_post_formats_select(_this_key, 'no');
			}
			
			_this.on('click', function(){
				airtheme_theme_post_formats_select(_this_key, 'click');
				airtheme_theme_gallery_select();
			});
	    });
		
		//theme property
		var _property_item = $('.property-item');
		if(_property_item.length){
			_property_item.each(function(){
	            var _this = $(this);
				var _this_parents = _this.parent();
				var _this_add = _this.find('.property-add');
				var _this_remove = _this.find('.property-remove');
				var _this_last, _this_clone;
				
				_this_add.on('click', function(){
					_this_last = _this_parents.find('.property-item:last');
					_this_clone = _this_last.clone();
					_this_clone.find('input, textarea').val('');
					_this_last.after(_this_clone);
					_this_clone.find('.property-add').addClass('hidden');
					_this_clone.find('.property-remove').removeClass('hidden').on('click', function(){
						$(this).parents('.property-item').remove();
					});
				});
				
				_this_remove.on('click', function(){
					_this.remove();
				});
	        });
		}
		
		//theme multiple button
		var _buttons_item = $('.buttons-item');
		if(_buttons_item.length){
			_buttons_item.each(function(){
	            var _this = $(this);
				var _this_parents = _this.parent();
				var _this_add = _this.find('.buttons-add');
				var _this_remove = _this.find('.buttons-remove');
				var _this_last, _this_clone;
				
				_this_add.on('click', function(){
					_this_last = _this_parents.find('.buttons-item:last');
					_this_clone = _this_last.clone();
					_this_clone.find('input').val('');
					_this_last.after(_this_clone);
					_this_clone.find('.buttons-add').addClass('hidden');
					_this_clone.find('.buttons-remove').removeClass('hidden').on('click', function(){
						$(this).parents('.buttons-item').remove();
					});
				});
				
				_this_remove.on('click', function(){
					_this.remove();
				});
	        });
		}
		
		//theme list layout builder
		var _layout_builder = $('.ux-theme-layout-builder');
		var _layout_builder_editor = $('#wp-portfolio_list_layout_builder_editor-wrap');
		if(_layout_builder.length){
			_layout_builder_field_val();
			_layout_builder.each(function(index, element){
				var _this = $(this);
				var _this_click = _this.find('a');
				var _this_parents = _this.parent();
				var _this_add = _this.find('.layout-builder-add');
				var _this_remove = _this.find('.layout-builder-remove');
				
				_layout_builder_event('active', _this_click);
				_layout_builder_event('add', _this_add);
				_layout_builder_event('remove', _this_remove);
			});
			
			$('form#post').on('submit', function(){
				var _layout_builder_editor_num = _layout_builder_editor.attr('rel');
				var _layout_builder_content = $('.layout-builder-content[rel="' +_layout_builder_editor_num+ '"]');
				
				_layout_builder_content.val($('#portfolio_list_layout_builder_editor').val());
				
				_layout_builder_field_val();
			});
		}

		$('#portfolio_list_layout_builder_editor').on('change', function(){
			var index = Number(_layout_builder_editor.attr('rel')),
				textarea = $('textarea.layout-builder-content:eq(' +index+ ')');
			
			textarea.val($(this).val());
		});
		
		//theme list layout builder field val
		function _layout_builder_field_val(){
			$('.ux-theme-layout-builder').each(function(index){
	            var _this = $(this);
				var _this_input = _this.find('input');
				var _this_content = _this.find('.layout-builder-content');
				var _this_name = _this.data('thisname');
				
				_this_input.attr('name', 'ux_theme_meta['+_this_name+']['+index+']');
				_this_content.attr('name', 'ux_theme_meta[layout-builder-content]['+index+']');
	        });
		}
		
		//theme list layout builder event
		function _layout_builder_event(event, el){
			el.on('click', function(){
				var _this = $(this);
				var _this_parent = _this.parents('.ux-theme-layout-builder');
				var _this_parents = _this_parent.parent();
				var _this_input = _this_parent.find('input');
				var _this_val = $(this).attr('class');
				var _this_last, _this_clone, _this_click, _this_add, _this_remove, _this_last_num;
				
				switch(event){
					case 'active':
						_this_parent.find('li').removeClass('active');
						_this.parent('li').addClass('active');
						_this_input.val(_this_val);
						
						var _layout_builder_editor_num = _layout_builder_editor.attr('rel');
						var _layout_builder_content = $('.layout-builder-content[rel="' +_layout_builder_editor_num+ '"]');
						
						_layout_builder_content.val($('#portfolio_list_layout_builder_editor').val());
						
						if(_this.is('.list_layout_5')){
							_layout_builder_editor.show().insertAfter(_this_parent);
							$('#portfolio_list_layout_builder_editor').val(_this_parent.find('.layout-builder-content').val())
							_layout_builder_editor.attr('rel', _this_parent.find('.layout-builder-content').attr('rel'));
						}else{
							_layout_builder_editor.hide();
						}
						
						_layout_builder_field_val();
						
					break;
					
					case 'add':
						var _layout_builder_editor_num = _layout_builder_editor.attr('rel');
						var _layout_builder_content = $('.layout-builder-content[rel="' +_layout_builder_editor_num+ '"]');
						
						_layout_builder_content.val($('#portfolio_list_layout_builder_editor').val());
						_layout_builder_editor.hide();
						
						_this_last = $('.ux-theme-layout-builder:last');
						_this_last_num = _this_last.find('.layout-builder-content').attr('rel');
						_this_clone = _this_last.clone();
						_this_clone.find('.layout-builder-content').attr('rel', Number(_this_last_num)+1).val('');
						_this_last.after(_this_clone);
						_this_click = _this_clone.find('a');
						_this_add = _this_clone.find('.layout-builder-add');
						_this_remove = _this_clone.find('.layout-builder-remove');
						_this_clone.find('.layout-builder-add').addClass('hidden');
						_this_clone.find('.layout-builder-remove').removeClass('hidden').on('click', function(){
							$(this).parents('.ux-theme-layout-builder').remove();
						});
						
						_layout_builder_event('active', _this_click);
						_layout_builder_event('add', _this_add);
						_layout_builder_event('remove', _this_remove);
						_layout_builder_field_val();
					break;
					
					case 'remove':
						_this_parent.remove();
						_layout_builder_field_val();
					break;
				}
				
				return false;
			});
			
			
		}
		
		if($('#ux-option-interface .theme-option-item .row').length){
			$('#ux-option-interface .theme-option-item .row').each(function(){
	            var _select = $(this).find('select');
				
				_select.on('change', function(){
					var _this = $(this);
					var _this_name = _this.attr('data-class');
					var _this_control = $('.theme-option-item [data-name=\"' + _this_name + '\"]');
					var _this_val = _this.val();
					
					_this_control.each(function(){
						var _control = $(this);
						var _control_val = _control.attr('data-value');
						if(_control_val == _this_val){
							_control.show();
						}else{
							_control.hide();
						}
					});
					
				});
	        });
		}
		
		//theme footer elements
		function _footer_elements(el){
			var _elements = el.parents('.ux-theme-footer-elements');
			var _add = el.find('.footer-element-add');
			var _move = el.find('.footer-element-remove');
			var _select = el.find('.ux-theme-footer-element-type');
			var _menu = el.find('.ux-theme-footer-element-menu');
			var _text = el.find('.ux-theme-footer-element-text');
			
			_add.on('click', function(){
				var _last = _elements.find('.ux-theme-footer-element-item:last');
				var _clone = _last.clone();
				
				_last.after(_clone);
				
				var _clone_add = _clone.find('.footer-element-add');
				var _clone_remove = _clone.find('.footer-element-remove');
				var _clone_select = _clone.find('.ux-theme-footer-element-type');
				var _clone_menu = _clone.find('.ux-theme-footer-element-menu');
				var _clone_text = _clone.find('.ux-theme-footer-element-text');
				
				_clone_menu.addClass('hidden');
				_clone_text.addClass('hidden');
				_clone_add.addClass('hidden');
				_clone_remove.removeClass('hidden').on('click', function(){
					$(this).parents('.ux-theme-footer-element-item').remove();
				});
				
				_footer_elements_change(_clone_select, _clone_menu, _clone_text);
			});
			
			_move.on('click', function(){
				el.remove();
			});
			
			_footer_elements_change(_select, _menu, _text);
		}
		
		//theme footer elements change
		function _footer_elements_change(_select, _menu, _text){
			_select.on('change', function(){
				switch($(this).val()){
					case 'menu':
						_menu.removeClass('hidden');
						_text.addClass('hidden');
					break;
					
					case 'text':
						_menu.addClass('hidden');
						_text.removeClass('hidden');
					break;
					
					default:
						_menu.addClass('hidden');
						_text.addClass('hidden');
					break;
				}
			});
		}
		
		//theme footer element item
		var _footer_element_item = $('.ux-theme-footer-element-item');
		if(_footer_element_item.length){
			_footer_element_item.each(function(){
	            var el = $(this);
				_footer_elements(el);
	        });
		}
		
		//theme
		var _airtheme_theme_tabs = $('.ux-theme-tabs');
		if(_airtheme_theme_tabs.length){
			var _airtheme_theme_option_form = $('#ux-theme-option-form');
			var _form_action = _airtheme_theme_option_form.attr('action');
			var href = window.location.hash;
			
			if(href){
				$('.ux-theme-tabs .nav-tabs a[href=\"' +href+ '\"]').tab('show');
			}
			
			_airtheme_theme_tabs.find('.nav-tabs a').on('click', function(){
				var _this = $(this),
					_this_href = _this.attr('href'),
					_this_target = _this.data('target');
				
				_airtheme_theme_option_form.attr('action', _form_action + _this_href);
				
				if(_this_target == 'open'){
					window.location.href = _this_href;
				}
				
			});
		}
		
		//pb switch
		var _airtheme_pb_switch = $('.switch-btn');
		if(_airtheme_pb_switch.length){
			$('.switch-btn').on('click', function(){
				var gallery_pagebuilder = $('[data-super="theme_meta_gallery_template"][data-supervalue="pagebuilder"]');
				
				if($(this).hasClass('button-primary')){
					enabled_pd_hide_container('on');
					gallery_pagebuilder.show();
				}else{
					enabled_pd_hide_container('off');
					gallery_pagebuilder.hide();
				}
			});
		}
		
		//window resize
		$(window).on('resize',function(){
			airtheme_theme_gallery_select();
		}); 
		
	});

	$(window).on('load', function(){
		var adminmenuwrap = $('#adminmenuwrap');
		var airtheme_theme_modal = $('#ux-theme-modal');
		
		//theme post formats select wp 5.0
		if($('div.block-editor').length){
			var currentFormat = wp.data.select('core/editor').getEditedPostAttribute('format'),
				formatsSelect = function(currentFormat){
				var normalSortables = $('#normal-sortables');
				normalSortables.find('.ux-theme-meta-box').each(function() {
					var thisBox = $(this),
						thisBoxParents = thisBox.parents('.postbox'),
						thisFormat = thisBox.data('format'),
						thisChildren = thisBox.find('[data-format]'),
						thisChildrenFormat,
						uxPBSwitch = $('#ux-pb-switch [name="ux-pb-switch"]');
						
					if(thisFormat){
						if(thisFormat == currentFormat){
							thisBoxParents.show();
							if(thisBoxParents.hasClass('closed')){
								thisBoxParents.trigger('click');
							}
						}else{
							thisBoxParents.hide();
						}
					}
					
					if(uxPBSwitch.length){
						if(uxPBSwitch.val() == 'pagebuilder' && thisBox.is('#option_gallery-setting')){
							thisBox.hide();
						}
					}
					
					thisChildren.each(function(){
						thisChildrenFormat = $(this).data('format');
						if(thisChildrenFormat!=''){
							if(thisChildrenFormat == currentFormat){
								$(this).show();
							}else{
								$(this).hide();
							}
							
							airtheme_theme_switch_control();
						}
					});

				});
			};
			
			formatsSelect(currentFormat);
			
			wp.data.subscribe(function () {
				var currentFormat = wp.data.select('core/editor').getEditedPostAttribute('format'),
					normalSortables = $('#normal-sortables');
				
				formatsSelect(currentFormat);
			});
		}

	});
	
})(jQuery); 