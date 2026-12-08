(function () {
	tinymce.create('tinymce.plugins.CBEdiotorExtension', {
		/**
		 * Initializes the plugin, this will be executed after the plugin has been created.
		 * This call is done before the editor instance has finished it's initialization so use the onInit event
		 * of the editor instance to intercept that event.
		 *
		 * @param {tinymce.Editor} ed Editor instance that the plugin is initialized in.
		 * @param {string} url Absolute URL to where the plugin is located.
		 */
		init: function (ed, url) {
			ed.addButton('cb_image', {
				title: 'Insert Image',
				icon: 'image',
				onclick: function () {
					var frame = wp.media({
	                    multiple: false,
	                    library: {
	                        type: ['image/jpeg', 'image/gif', 'image/png', 'image/bmp', 'image/tiff', 'image/x-icon', 'image/svg+xml']
	                    }
	                });
	                frame.on('select', function () {
	                    var imgObj = frame.state().get('selection').first().toJSON();
	                    if ( ! imgObj instanceof Object ) return;
	                    var alt = 'Image';
	                    var url = imgObj.hasOwnProperty('url') && imgObj['url'] ? imgObj['url'] : false;

	                    if (imgObj.hasOwnProperty('alt') && imgObj['alt']) {
	                    	alt = imgObj['alt'];
	                    } else if (imgObj.hasOwnProperty('title') && imgObj['title']) {
	                    	alt = imgObj['title'];
	                    }
	                    var img = '<img src="'+ url +'" width="100" class="img-in-text" style="" alt="'+ alt +'" />';
	                    tinymce.activeEditor.execCommand('mceInsertContent', false, img);
	                });

	                frame.open();
	            }
			});

			ed.addButton('cb_source_code', {
				title: 'Source code',
				icon: 'code',
				onclick: function () {
					var global$1 = tinymce.util.Tools.resolve('tinymce.dom.DOMUtils');
					var minWidth = ed.getParam('code_dialog_width', 600);
					var minHeight = ed.getParam('code_dialog_height', Math.min(global$1.DOM.getViewPort().h - 200, 500));
					var win = ed.windowManager.open({
						title: 'Source code',
						body: {
							type: 'textbox',
							name: 'cb_source_code',
							multiline: true,
							minWidth: minWidth,
							minHeight: minHeight,
							spellcheck: false,
							style: 'direction: ltr; text-align: left'
						},
						onSubmit: function (e) {
							ed.focus();
							ed.undoManager.transact(function () {
								ed.setContent(e.data.cb_source_code);
							});
							ed.selection.setCursorLocation();
							ed.nodeChanged();
						}
					});
					win.find('#cb_source_code').value(ed.getContent({
						source_view: true
					}));
				}
			});
		},

		/**
		 * Creates control instances based in the incomming name. This method is normally not
		 * needed since the addButton method of the tinymce.Editor class is a more easy way of adding buttons
		 * but you sometimes need to create more complex controls like listboxes, split buttons etc then this
		 * method can be used to create those.
		 *
		 * @param {String} n Name of the control to create.
		 * @param {tinymce.ControlManager} cm Control manager to use inorder to create new control.
		 * @return {tinymce.ui.Control} New control instance or null if no control was created.
		 */
		createControl: function (n, cm) {

		},

		/**
		 * Returns information about the plugin as a name/value array.
		 * The current keys are longname, author, authorurl, infourl and version.
		 *
		 * @return {Object} Name/value array containing information about the plugin.
		 */
		getInfo: function () {
			return null;
		}
	});

	// Register plugin
	tinymce.PluginManager.add('cb_editor_extension', tinymce.plugins.CBEdiotorExtension);
})();