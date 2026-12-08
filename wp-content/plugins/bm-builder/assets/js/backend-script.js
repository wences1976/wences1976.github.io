(function ($) {

    "use strict";

    var UxCB = [],
        UxCBModules = [],
        uxMods = [];

    //window
    UxCB.win = $(window);

    //document
    UxCB.doc = $(document);

    //selector
    UxCB.body = $('body');
    UxCB.html = $('html');
    UxCB.toolAddModule = $('#ux-cb-page-options-add-module');
    UxCB.pageContentWrap = $('#wp-content-wrap');
    UxCB.pageContentTextarea = $('#content');
    UxCB.pageContentIframe = $('#content_ifr');
    UxCB.pageOptionsButton = $('#ux-cb-page-options-button');
    UxCB.pageCustomizeTools = $('.ux-cb-customize-tools');
    UxCB.pageCustomizeSidebar = $('.ux-cb-customize-sidebar');
    UxCB.pageCustomizePreview = $('.ux-cb-customize-preview');
    UxCB.pageCustomizePreviewContainer = $('.ux-cb-customize-preview-container');
    UxCB.pageCustomizeTemplates = $('.ux-cb-customize-templates');
    UxCB.pageCustomizeTemplatesEditor = UxCB.pageCustomizeTemplates.find('.wp-editor-wrap');
    UxCB.pageCustomizeTemplatesSelector = UxCB.pageCustomizeTemplates.find('.ux-cb-module-selector-tools');
    UxCB.pageCustomizeTemplatesColor = UxCB.pageCustomizeTemplates.find('.ux-cb-module-theme-color');
    UxCB.pageCustomizeModuleSelector = $('.ux-cb-customize-module-selector');
    UxCB.pageFullOverlay = $('.ux-cb-full-overlay');
    UxCB.pageTemplatesSaveAsContainer = $('.ux-cb-page-template-save-as-container');
    UxCB.pageChooseTemplates = $('#ux-cb-choose-templates');
    UxCB.pluginPage = $('#ux-cb-current-plugin_page');
    UxCB.fontsPluginPageSave = $('.__ux_theme_wrap[data-module-id*="ux-cb-fonts"] button.__ux_theme_save_button');
    UxCB.toolsPluginPageSave = $('.__ux_theme_wrap[data-module-id*="ux-cb-tools"] button.__ux_theme_save_button');
    UxCB.slugsPluginPageSave = $('.__ux_theme_wrap[data-module-id*="ux-cb-slugs"] button.__ux_theme_save_button');
    UxCB.module = UxCB.pageCustomizePreviewContainer.find('.module');
    UxCB.modal = UxCB.pageFullOverlay.find('.ux-modal');
    UxCB.modalTitle = UxCB.modal.find('.ux-modal-title');
    UxCB.modalBody = UxCB.modal.find('.ux-modal-body');
    UxCB.modalClose = UxCB.modal.find('.ux-modal-header .close');
    UxCB.modalSave = UxCB.modal.find('.ux-modal-header .save');
    UxCB.videoGuideWrap = $('#__ux_video_wrap');
    UxCB.videoGuidePlay = $('#__ux_video_play_btn');
    UxCB.videoGuideClose = UxCB.videoGuideWrap.find('#__ux_video_close');
    UxCB.videoIframe = UxCB.videoGuideWrap.find('iframe');
    UxCB.blockEditor = $('.block-editor');

    UxCB.snButton = [];
    UxCB.snModule = [];
    UxCB.itemsAddClone = '';
    UxCB.addModulePrototype = false;
    UxCB.addModuleGroupPosition = false;
    UxCB.slideGroupTemplate = false;
    UxCB.modalClickedOpenerEl = '';
    UxCB.itemsFontsClone = '';
    UxCB.activeModuleChangeRow = false;
    UxCB.gridstackColumns = 24;
    UxCB.existingModules = [];
    UxCB.teatareas = [];
    UxCB.themeUrl = '';
    UxCB.col1 = 100;
    UxCB.winW = UxCB.win.width();
    UxCB.urlAlphabet = 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict';

    UxCB.wpEditorInit = function(){};
    UxCB.wpEditorRemove = function(){};
    UxCB.miniTextareaId = '';

    // History Manager for Undo/Redo functionality
    UxCB.history = {
        states: [],
        currentIndex: -1,
        maxStates: 50,
        isUndoing: false,
        isRedoing: false,
        
        // Initialize history manager
        init: function() {
            this.states = [];
            this.currentIndex = -1;
            this.isUndoing = false;
            this.isRedoing = false;
            this.updateButtons();
        },
        
        // Save current state
        saveState: function() {
            // Don't save state while undoing or redoing
            if (this.isUndoing || this.isRedoing) {
                return;
            }
            
            var container = UxCB.pageCustomizePreviewContainer.find('.bm-builder');
            if (!container.length) {
                return;
            }
            
            // Get current HTML content
            var html = container.html();
            
            // Don't save if it's the same as the last state
            if (this.currentIndex >= 0 && this.states[this.currentIndex].html === html) {
                return;
            }
            
            // Remove any states after current index (when user makes a change after undoing)
            if (this.currentIndex < this.states.length - 1) {
                this.states = this.states.slice(0, this.currentIndex + 1);
            }
            
            // Add new state
            this.states.push({
                html: html,
                existingModules: UxCB.existingModules.slice(), // Clone the array
                timestamp: Date.now()
            });
            
            // Limit max states
            if (this.states.length > this.maxStates) {
                this.states.shift();
            } else {
                this.currentIndex++;
            }
            
            this.updateButtons();
        },
        
        // Undo last action
        undo: function() {
            if (this.currentIndex <= 0) {
                return false;
            }
            
            this.isUndoing = true;
            this.currentIndex--;
            this.restoreState();
            this.updateButtons();
            
            var self = this;
            setTimeout(function() {
                self.isUndoing = false;
            }, 100);
            
            return true;
        },
        
        // Redo last undone action
        redo: function() {
            if (this.currentIndex >= this.states.length - 1) {
                return false;
            }
            
            this.isRedoing = true;
            this.currentIndex++;
            this.restoreState();
            this.updateButtons();
            
            var self = this;
            setTimeout(function() {
                self.isRedoing = false;
            }, 100);
            
            return true;
        },
        
        // Restore state at current index
        restoreState: function() {
            var state = this.states[this.currentIndex];
            if (!state) {
                return;
            }
            
            var container = UxCB.pageCustomizePreviewContainer.find('.bm-builder');
            if (!container.length) {
                return;
            }
            
            // Restore HTML
            container.html(state.html);
            
            // Restore existing modules
            UxCB.existingModules = state.existingModules.slice();
            
            // Re-initialize modules
            UxCB.module = UxCB.pageCustomizePreviewContainer.find('.module');
            if (UxCB.module.length) {
                UxCB.module.each(function() {
                    var module = $(this);
                    UxCB.fnModuleHover(module);
                    UxCB.fnModEditToolsEvent(module);
                    UxCB.fnDoubleClick(module, 'history-restore');
                    UxCB.fnIsModToolsOverlap(module);
                    UxCB.fnModToolsOffScreen(module);
                    
                    var moduleContent = module.find('> .module-inside > .module-content');
                    if (moduleContent.is('.sub-module-sortable')) {
                        UxCB.fnModuleSortable(moduleContent);
                    }
                });
                UxCB.fnModuleRefreshSort();
            }
        },
        
        // Update undo/redo buttons state
        updateButtons: function() {
            var undoBtn = $('#ux-cb-page-options-undo');
            var redoBtn = $('#ux-cb-page-options-redo');
            
            if (undoBtn.length) {
                undoBtn.prop('disabled', this.currentIndex <= 0);
            }
            if (redoBtn.length) {
                redoBtn.prop('disabled', this.currentIndex >= this.states.length - 1);
            }
        },
        
        // Check if can undo
        canUndo: function() {
            return this.currentIndex > 0;
        },
        
        // Check if can redo
        canRedo: function() {
            return this.currentIndex < this.states.length - 1;
        }
    };

    if ( document.readyState === 'complete' && wp.editor ) {
        UxCB.wpEditorInit = wp.editor.initialize ? wp.editor.initialize : function(){};
        UxCB.wpEditorRemove = wp.editor.remove ? wp.editor.remove : function(){};
    } else {
        document.addEventListener( 'readystatechange', function(){
            UxCB.wpEditorInit = wp.editor && wp.editor.initialize ? wp.editor.initialize : function(){};
            UxCB.wpEditorRemove = wp.editor && wp.editor.remove ? wp.editor.remove : function(){};
        });
    }

    var defaultMetaUxCbContent;
    if (window.seaMetaID) defaultMetaUxCbContent = $('#postcustom #meta-'+ window.seaMetaID +'-value');
    if (window.seaThemeLocalUrl) UxCB.themeUrl = seaThemeLocalUrl;

    //Font style options selector 
    UxCB.lineHeightArr = ['1.0', '1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '1.8', '1.9', '2.0', '2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7', '2.8', '2.9', '3.0', '3.5', '4.0', '4.5', '5.0' ],
    UxCB.letterSpaceArr = ['0px', '0.5px', '1px', '1.5px', '2px', '2.5px', '3px', '3.5px', '4px', '4.5px', '5px', '5.5px', '6px', '6.5px', '7px', '7.5px', '8px', '8.5px', '9px', '9.5px', '10px', '11px', '12px', '13px', '14px', '15px'],
    UxCB.mobileFontSizeArr = ['4px', '6px', '8px', '9px', '10px', '11px', '12px', '13px', '14px', '15px', '16px', '17px', '18px', '20px', '22px', '24px', '26px', '28px', '30px', '32px', '34px', '36px', '38px', '40px', '42px', '44px', '46px', '48px', '50px', '52px', '54px', '56px', '58px', '60px', '72px', '84px', '96px'],        
    UxCB.tabletFontSizeArr = ['4px', '6px', '8px', '9px', '10px', '11px', '12px', '13px', '14px', '15px', '16px', '17px', '18px', '20px', '22px', '24px', '26px', '28px', '30px', '32px', '34px', '36px', '38px', '40px', '42px', '44px', '46px', '48px', '50px', '52px', '54px', '56px', '58px', '60px', '72px', '84px', '96px'],        
    UxCB.fontSizeArr = ['8px', '9px', '10px', '11px', '12px', '13px', '14px', '15px', '16px', '17px', '18px', '20px', '22px', '24px', '26px', '28px', '30px', '32px', '34px', '36px', '38px', '40px', '42px', '44px', '46px', '48px', '50px', '52px', '54px', '56px', '58px', '60px', '72px', '84px', '96px', '120px', '144px', '168px', '192px', '1vw', '1.2vw', '1.4vw', '1.6vw', '1.8vw', '2vw', '2.2vw', '2.4vw', '2.6vw', '2.8vw', '3vw', '3.4vw', '3.8vw', '4vw', '4.4vw', '4.8vw', '5vw', '5.4vw', '5.8vw', '6vw', '6.4vw', '6.8vw', '7vw', '7.4vw', '7.8vw', '8vw', '8.4vw', '8.8vw', '9vw', '9.4vw', '9.8vw', '10vw'],
    UxCB.lineHeightArr = UxCB.lineHeightArr.map( item => {
        return { title: item, inline:'span', styles:{'line-height':item} }
    });

    UxCB.fontSizeArr = UxCB.fontSizeArr.map( item => {
        return { title: item, inline:'span', styles:{'font-size':item} }
    });

    UxCB.mobileFontSizeArr = UxCB.mobileFontSizeArr.map( item => {
        return { title: item, inline:'span', attributes:{'data-msize':item} }
    });

    UxCB.tabletFontSizeArr = UxCB.tabletFontSizeArr.map( item => {
        return { title: item, inline:'span', attributes:{'data-tsize':item} }
    });

    UxCB.letterSpaceArr = UxCB.letterSpaceArr.map( item => {
        return { title: item, inline:'span', styles:{'letter-spacing':item} }
    });          

    //Mark the browser
    function get_browser() {
        var ua = navigator.userAgent,
            tem, M = ua.match(/(opera|chrome|safari|firefox|msie|trident(?=\/))\/?\s*(\d+)/i) || [];
        if (/trident/i.test(M[1])) {
            tem = /\brv[ :]+(\d+)/g.exec(ua) || [];
            return {
                name: 'IE',
                version: (tem[1] || '')
            };
        }
        if (M[1] === 'Chrome') {
            tem = ua.match(/\bOPR\/(\d+)/)
            if (tem != null) {
                return {
                    name: 'Opera',
                    version: tem[1]
                };
            }
        }
        M = M[2] ? [M[1], M[2]] : [navigator.appName, navigator.appVersion, '-?'];
        if ((tem = ua.match(/version\/(\d+)/i)) != null) {
            M.splice(1, 1, tem[1]);
        }
        return {
            name: M[0],
            version: M[1]
        };
    }

    var ux_browser = get_browser();
    var ux_browser_name = ux_browser.name;
    var ux_browser_version = ux_browser.version;

    if (navigator.appVersion.indexOf('Edge') > -1) {
        ux_browser_name = 'Edge';
        ux_browser_version = '';
    }

    UxCB.body.addClass(ux_browser_name + ux_browser_version);

    //Multiple Inputs Lock btn
    UxCB.fnMultiInputsLock = rows => {
        rows.each(function(){
            const row = $(this), lockBtn = row.find('.inputs-lock'), inputValueArr = [] 
            row.find('input').each( (index,item) => {
                item = $(item)
                const inputValue = item.val()
                inputValueArr.push(inputValue);
                item.on('focus', () => {
                    if (index !== 0) row.addClass('unlock');
                })
                if(!row.hasClass('padding-row')) {
                    //disable module wrap scrolling if mouse whell on input
                    item.on('mouseenter', ()=>{
                        UxCB.modalBody.css('overflow','hidden')
                    }).on('mouseleave', ()=>{
                        UxCB.modalBody.css('overflow','')
                    })
                }
                item.on('input propertychange', el => {
                    if (index === 0 && lockBtn.length && !row.hasClass('unlock')) {
                        if(row.hasClass('padding-row')) {
                            item.parent().siblings().find('input').val(el.target.value)
                        } else {
                            item.siblings('input').val(el.target.value)
                        }
                    }
                })

            })
            let newArr = []
            //remove repeated value
            for(let i = 0; i < inputValueArr.length; i++) {
                if (newArr.indexOf(inputValueArr[i]) === -1) newArr.push(inputValueArr[i])
            }
            if (newArr.length > 1) row.addClass('unlock');
            lockBtn.on('click', function() {
                row.toggleClass('unlock')
            })
        })
    }

    //Video Guide
    UxCB.videoGuide = function () {

        UxCB.videoGuidePlay.on('click', function () {
            var src = UxCB.videoIframe.attr('data-src').replace('autoplay=0', 'autoplay=1');
            if (!UxCB.videoGuideWrap.is(":visible")) {
                UxCB.videoGuideWrap.slideDown(300);
                UxCB.videoIframe.attr('src', src);
            } else {
                UxCB.videoGuideWrap.slideUp(300);
                UxCB.videoIframe.attr('data-src', src).attr('src', '');
            }
            return false;
        });
        UxCB.videoGuideClose.on('click', function () {
            if (UxCB.videoGuideWrap.is(":visible")) {
                UxCB.videoGuideWrap.slideUp(300);
                UxCB.videoIframe.attr('data-src', src).attr('src', '');
            }
            return false;
        });

    };

    //Load session
    UxCB.gridStackExpand = localStorage.getItem('gridStackExpand') ? localStorage.getItem('gridStackExpand') : 'off';
    UxCB.gridStackFloat = localStorage.getItem('gridStackFloat') ? localStorage.getItem('gridStackFloat') : 'on';

    //select control class
    UxCB.classSelectControl = function (selector, tagName) {
        var itemRow = selector.parents('.ux-cb-module-field-item-row');

        switch (tagName) {
            case 'SELECT':
                selector.on('change', function (event, triggerEvent, triggerResult) {
                    var item = $(this), 
                        thisName = item.attr('name'),
                        thisValue = item.val(),
                        thisControlContainer = $('tr[data-name="' + thisName + '"], table[data-name="' + thisName + '"], tbody[data-name="' + thisName + '"]');

                    if (thisControlContainer.length) {
                        thisControlContainer.each(function () {
                            const thisCon = $(this);
                            if (thisCon.is('.control-' + thisValue)) {
                                thisCon.show();
                            } else {
                                thisCon.hide();
                            }
                        });
                    }

                    switch (thisName) {
                        case '__ux_cb_module_fonts_resource':
                            UxCB.fnLoadFontsResource($(this), triggerEvent, triggerResult);
                            break;
                        case '__ux_cb_module_single_image_svg_align':
                            var svg = $('.__ux_cb_module_single_image_svg svg');
                            UxCB.fnModuleSvgProcess(svg, 'single-image', false, false, thisValue);
                            break;
                    }
                });
                break;

            case 'BUTTON':
                selector.on('click', function () {
                    var btn = $(this),
                        thisTextOn = btn.data('text-on'),
                        thisTextOff = btn.data('text-off'),
                        thisInput = btn.next('input'),
                        thisName = thisInput.attr('name'),
                        thisControlContainer = $('tr[data-name="' + thisName + '"], table[data-name="' + thisName + '"], tbody[data-name="' + thisName + '"]'),
                        thisValue;

                    switch (thisName) {
                        default:
                            if (btn.hasClass('on')) {
                                btn.removeClass('on').addClass('off').text(thisTextOff);
                                thisValue = 'off';
                            } else {
                                btn.removeClass('off').addClass('on').text(thisTextOn);
                                thisValue = 'on';
                            }
                            thisInput.val(thisValue);

                            if (thisControlContainer.length) {
                                thisControlContainer.each(function () {
                                    let thisCon = $(this);
                                    if (thisCon.is('.control-' + thisValue)) {
                                        thisCon.show();
                                    } else {
                                        thisCon.hide();
                                    }
                                });
                            }
                            break;
                    }
                });
                break;

            case 'UL':
                selector.find('> li').on('click', function () {
                    var thisInput = selector.next('input'),
                        thisName = thisInput.attr('name'),
                        thisValue = $(this).attr('data-value'),
                        thisControlContainer = $('tr[data-name="' + thisName + '"], table[data-name="' + thisName + '"], tbody[data-name="' + thisName + '"]');

                    thisInput.val(thisValue);

                    if (thisControlContainer.length) {
                        thisControlContainer.each(function () {
                            let thisCon = $(this);
                            if (thisCon.is('.control-' + thisValue)) {
                                thisCon.show();
                            } else {
                                thisCon.hide();
                            }
                        });
                    }
                });
                break;
        }

        return selector;
    }

    //function convert string
    UxCB.fnConvertString = function (content) {
        var string = content;
        try {
            string = string.replace(/\r\n/g, "<br>")
            string = string.replace(/\n/g, "<br>");
        } catch (e) {}
        return string;
    }

    //function theme color
    UxCB.fnThemeColor = function (colorID) {
        if (colorID == '') {
            colorID = 'none';
        }

        var color = UxCB.pageCustomizeTemplatesColor.find('[data-value="' + colorID + '"]');

        return color.data('rgb');
    }

    //function load fonts management container
    UxCB.fnLoadFontsManagementContainer = function () {
        var module = UxCB.pluginPage.parent('.__ux_theme_wrap'),
            moduleID = module.data('module-id');

        $.post(ajaxurl, {
            'action': 'ux_cb_ajax_load_module_fields',
            'security': ux_cb_security.load_module_fields_nonce,
            'moduleID': moduleID,
            'moduleUnique': UxCB.pluginPage.val()
        }).done(function (result) {
            var content = $(result);

            if (content) {
                UxCB.fnModuleFieldsProcess(content, module, false, module);
            }
        });
    }

    //function fonts management save ajax
    UxCB.fnFontsManagementSaveAjax = function (itemFields, moduleID, saveBtn, saveStatus, itemParents) {
        saveBtn.text(saveStatus.ing);
        itemParents.css('opacity', 0.3).css('pointer-events', 'none');

        $.post(ajaxurl, {
            'action': 'ux_cb_fonts_lists_save',
            'security': ux_cb_security.fonts_lists_save_nonce,
            'itemFields': itemFields,
            'moduleID': moduleID
        }).done(function (result) {
            result = UxCB.fnClearTrim(result);
            if (result == 'ok') {
                saveBtn.text(saveStatus.ed);
                itemParents.css('opacity', 1).css('pointer-events', 'auto');

                setTimeout(function () {
                    saveBtn.text(saveStatus.sv);
                }, 100);
            }
        });
    }

    //function post type slugs save
    UxCB.fnPostTypeSlugSave = function () {
        UxCB.slugsPluginPageSave.each(function () {
            $(this).on('click', function () {
                var saveBtn = $(this),
                    itemParents = $('.__ux_theme_wrap .ux-cb-module-fields-container'),
                    itemFields = false,
                    moduleID = UxCB.pluginPage.val(),
                    textSave = saveBtn.data('save'),
                    textSaving = saveBtn.data('saving'),
                    textSaved = saveBtn.data('saved');

                var saveStatus = [];
                saveStatus.ing = textSaving;
                saveStatus.ed = textSaved;
                saveStatus.sv = textSave;

                itemFields = itemParents.find('[name]').serializeArray();

                saveBtn.text(saveStatus.ing);
                itemParents.css('opacity', 0.3).css('pointer-events', 'none');

                $.post(ajaxurl, {
                    'action': 'ux_cb_post_type_slugs_save',
                    'security': ux_cb_security.post_type_slugs_save_nonce,
                    'itemFields': itemFields,
                    'moduleID': moduleID
                }).done(function (result) {
                    result = UxCB.fnClearTrim(result);console.log(result)
                    if (result === 'ok' || result === 'okok') {
                        saveBtn.text(saveStatus.ed);
                        itemParents.css('opacity', 1).css('pointer-events', 'auto');

                        setTimeout(function () {
                            saveBtn.text(saveStatus.sv);
                            location.reload();
                        }, 100);
                    }
                });
            });
        });
    }

    //function fonts management save
    UxCB.fnFontsManagementSave = function () {
        UxCB.fontsPluginPageSave.each(function () {
            $(this).on('click', function () {
                var saveBtn = $(this),
                    itemParents = $('.__ux_theme_wrap .ux-cb-module-fields-container'),
                    tabGeneralSettingsTab = itemParents.find('.ux-cb-module-field-region-tab[data-id="general-settings"]'),
                    tabGeneralSettingsContent = itemParents.find('.ux-cb-module-field-region-content[id="general-settings"]'),
                    tabSectionSettingsTab = itemParents.find('.ux-cb-module-field-region-tab[data-id="item-settings"]'),
                    tabSectionSettingsContent = itemParents.find('.ux-cb-module-field-region-content[id="item-settings"]'),
                    itemFields = false,
                    moduleID = UxCB.pluginPage.val(),
                    textSave = saveBtn.data('save'),
                    textSaving = saveBtn.data('saving'),
                    textSaved = saveBtn.data('saved'),
                    saveStatus = [];

                saveStatus.ing = textSaving;
                saveStatus.ed = textSaved;
                saveStatus.sv = textSave;


                if (moduleID != 'ux-cb-fonts-definition') {
                    itemFields = itemParents.find('[name]').serializeArray();
                    UxCB.fnFontsManagementSaveAjax(itemFields, moduleID, saveBtn, saveStatus, itemParents);
                } else {
                    if (!tabGeneralSettingsTab.hasClass('active')) {
                        var itemsItem = tabGeneralSettingsContent.find('.ux-cb-module-field-items > li.active'),
                            unique = itemsItem.find('[name="_ux_cb_module_fonts_items"]'),
                            itemName = tabSectionSettingsContent.find('[name="__ux_cb_module_fonts_style_name"]'),
                            itemUnique = '',
                            doItemSave = true;

                        if (unique.length) {
                            itemUnique = unique.val();
                        }

                        if (tabSectionSettingsContent.find('.item-save-button.itemsAdd').length) {
                            if (itemName.val() == '') {
                                doItemSave = false;
                                UxCB.itemsAddClone.remove();
                                UxCB.itemsAddClone = '';
                            }
                            tabSectionSettingsContent.find('.item-save-button.itemsAdd').removeClass('itemsAdd');
                        }

                        if (doItemSave) {
                            saveBtn.text(saveStatus.ing);
                            itemFields = tabSectionSettingsContent.find('[name]:visible').serializeArray();

                            if (tabSectionSettingsContent.find('[name="__ux_cb_module_fonts_enable_base64"]').length) {
                                itemFields.push({
                                    'name': '__ux_cb_module_fonts_enable_base64',
                                    'value': tabSectionSettingsContent.find('[name="__ux_cb_module_fonts_enable_base64"]').val()
                                });
                            }

                            $.post(ajaxurl, {
                                'action': 'ux_cb_fonts_definition_save',
                                'security': ux_cb_security.fonts_definition_save_nonce,
                                'itemFields': itemFields,
                                'itemUnique': itemUnique
                            }).done(function (result) {
                                var itemText = itemName.val();
                                itemsItem.find('h6').text(itemText);
                                itemsItem.find('input[name="_ux_cb_module_fonts_items"]').val(result);
                                itemFields = tabGeneralSettingsContent.find('li [name]').serializeArray();
                                UxCB.fnFontsManagementSaveAjax(itemFields, moduleID, saveBtn, saveStatus, itemParents);
                            });
                        } else {
                            itemFields = tabGeneralSettingsContent.find('li [name]').serializeArray();
                            UxCB.fnFontsManagementSaveAjax(itemFields, moduleID, saveBtn, saveStatus, itemParents);
                        }
                    } else {
                        itemFields = tabGeneralSettingsContent.find('li:visible [name]').serializeArray();
                        UxCB.fnFontsManagementSaveAjax(itemFields, moduleID, saveBtn, saveStatus, itemParents);
                    }
                }
            });
        });
    }

    //function load fonts Resource
    UxCB.fnLoadFontsResource = function (selector, triggerEvent, triggerResult) {
        var name = selector.attr('name'),
            resource = selector.val();

        $.post(ajaxurl, {
            'action': 'ux_cb_fonts_load_resource',
            'security': ux_cb_security.fonts_load_resource_nonce,
            'resource': resource,
            'name': name,
            'triggerResult': triggerResult
        }).done(function (result) {
            var wrap = $('#' + name + '_' + resource),
                content = $(result);

            wrap.html(content);

            switch (resource) {
                case 'google-font':
                    UxCB.fnLoadFontsStyle(resource, name, wrap, false, false);
                    if (triggerEvent == 'itemsEdit') {
                        var contentName = content.attr('name');
                        $.each(triggerResult, function (index, field) {
                            if (contentName == field.name) {
                                content.val(field.value).trigger('change', [triggerEvent, triggerResult]);
                            }
                        });
                    }
                    break;
                case 'system-font':
                    var fieldSystemFonts = $('#__ux_cb_module_fonts_resource_system-font');

                    fieldSystemFonts.find('> select').each(function () {
                        $(this).on('change', function (a, b) {
                            $(this).attr('data-text', $(this).find('option:selected').text());
                            UxCB.fnFontsDefinitionSync('system-font');
                        });
                    });
                    break;

            }
        });

        if (resource == 'adobe-typekit') {
            var adobeTypekitSubmit = $('input[name="__ux_cb_module_fonts_resource_adobe-typekit-id"]').next();
            adobeTypekitSubmit.trigger('click', [triggerEvent, triggerResult]);
        }

        UxCB.fnFontsDefinitionSync(resource);
    }

    //function adobe typekit submit
    UxCB.fnAdobeTypekitSubmit = function (content) {
        var wrap = content.find('.ux-cb-module-fonts-adobe-typekit');

        wrap.find('.button').on('click', function (event, triggerEvent, triggerResult) {
            var kitID = $(this).prev(),
                kitIdVal = kitID.val(),
                kitToken = content.find('.__ux_cb_module_fonts_resource_adobe-typekit-token [name="__ux_cb_module_fonts_resource_adobe-typekit-token"]'),
                kitTokenVal = kitToken.val(),
                resource = 'adobe-typekit',
                name = '__ux_cb_module_fonts_resource';

            $.each(triggerResult, function (index, field) {
                if (field.name == '__ux_cb_module_fonts_resource_adobe-typekit-token') {
                    kitTokenVal = field.value;
                } else if (field.name == '__ux_cb_module_fonts_resource_adobe-typekit-id') {
                    kitIdVal = field.value;
                }
            });

            if (kitID) {
                $.post(ajaxurl, {
                    'action': 'ux_cb_fonts_load_resource',
                    'resource': resource,
                    'name': name,
                    'kitID': kitIdVal,
                    'triggerResult': triggerResult
                }).done(function (result) {
                    var wrap = $('#' + name + '_' + resource),
                        content = $(result);

                    wrap.html(content);
                    UxCB.fnLoadFontsStyle(resource, name, wrap, kitIdVal, kitTokenVal);
                    UxCB.fnFontsDefinitionSync('adobe-typekit');

                    if (triggerEvent == 'itemsEdit') {
                        var contentName = content.attr('name');
                        $.each(triggerResult, function (index, field) {
                            if (contentName == field.name) {
                                content.val(field.value).trigger('change', [triggerEvent, triggerResult]);
                            }
                        });
                    }
                });
            }
        });
    }

    //function load fonts style
    UxCB.fnLoadFontsStyle = function (resource, name, wrap, kitID, kitToken) {
        var fontFamily = wrap.find('select[name="__ux_cb_module_fonts_resource_' + resource + '_family"]');

        fontFamily.on('change', function (event, triggerEvent, triggerResult) {
            var fontFamilyVal = $(this).val(),
                fontFamilyText = fontFamily.find('[value="' + fontFamilyVal + '"]').text(),
                fontStyle = wrap.find('select[name="__ux_cb_module_fonts_resource_' + resource + '_style"]'),
                fontSubset = wrap.find('.ux-cb-module-field-checkbox-group');

            fontStyle.remove();
            fontSubset.remove();


            if ($(this).is('select[name="__ux_cb_module_fonts_resource_adobe-typekit_family"]')) {
                $(this).attr('data-text', $(this).find('option:selected').attr('data-slug'));
            } else {
                $(this).attr('data-text', $(this).find('option:selected').text());
            }
            UxCB.fnFontsDefinitionSync(resource);

            if (fontFamilyVal != -1) {
                fontFamily.attr('disabled', 'disabled');
                fontFamily.find('[value="' + fontFamilyVal + '"]').prepend('Loading... ');
                $.post(ajaxurl, {
                    'action': 'ux_cb_fonts_load_fonts_style',
                    'security': ux_cb_security.fonts_load_fonts_style_nonce,
                    'name': name,
                    'fontFamily': fontFamilyVal,
                    'resource': resource,
                    'kitID': kitID,
                    'kitToken': kitToken,
                    'triggerResult': triggerResult
                }).done(function (result) {
                    fontFamily.after(result);
                    fontFamily.removeAttr('disabled');
                    fontFamily.find('[value="' + fontFamilyVal + '"]').text(fontFamilyText);

                    $('select[name="__ux_cb_module_fonts_resource_google-font_style"]').on('change', function () {
                        $(this).attr('data-text', $(this).find('option:selected').text());
                        UxCB.fnFontsDefinitionSync('google-font');
                    });
                });
            }
        });
    }

    UxCB.fnHtmlEncode = function (str) {
        var s = "";
        if (str.length === 0) {
            return "";
        }
        s = str.replace(/&/g, "&amp;");
        s = s.replace(/</g, "&lt;");
        s = s.replace(/>/g, "&gt;");
        s = s.replace(/ /g, "&nbsp;");
        s = s.replace(/\'/g, "&#39;");
        s = s.replace(/\"/g, "&quot;");
        return s;
    }

    //Isotope Metro
    UxCB.fnIsotopeMetro = function(_this_wrap, grid_items){
        // _this_wrap = ('.container-masonry'),
        var winWidth   = window.innerWidth,
            m_list     = _this_wrap.find('.masonry-list'),
            listWidth  = m_list.width(),
            spaceH = m_list.data('spaceh'),
            spaceV = m_list.data('spacev'),
            col = m_list.data('col'),
            ratio  = _this_wrap.data('ratio'),
            gridText   = _this_wrap.data('text');  

        if (winWidth < 768) {
            spaceH = m_list.data('spaceh-m');
            spaceV = m_list.data('spacev-m');
            col = m_list.data('col-m');
        }

        if (ratio === '') {
            ratio = 0.75
        }

        var gridW = Math.floor(listWidth / col);

        

        grid_items.each(function () {
            var item = $(this), 
                grid = item.find('.grid-item-inside'),
                gridText = item.find('.grid-item-con-text-tit-shown'),
                gridTextH = 0;
            if (gridText.length) {
                gridTextH = gridText.height();
            }
            if (item.hasClass('grid-item-tall')){
                grid.css({ 
                    width : gridW * 1 - spaceH + 'px',
                    height : gridW * ratio*2 - spaceV + gridTextH*2 + 'px'
                });
                grid.find('.brick-content').css({
                    paddingTop: ((gridW * ratio*2 - spaceV + gridTextH)/(gridW * 1 - spaceH)) * 100 + '%'
                });
            } else if (item.hasClass('grid-item-long')) {
                grid.css({ 
                    width : gridW * 2 - spaceH + 'px',
                    height : gridW * ratio - spaceV + gridTextH + 'px',
                });
                grid.find('.brick-content').css({
                    paddingTop: ((gridW * ratio - spaceV)/(gridW * 2 - spaceH)) * 100 + '%'
                });
            } else if (item.hasClass('grid-item-big')) {
                grid.css({ 
                    width : gridW * 2 - spaceH + 'px',
                    height : gridW * ratio*2 - spaceV + gridTextH*2 + 'px',
                });
                grid.find('.brick-content').css({
                    paddingTop: ((gridW * ratio*2 - spaceV + gridTextH)/(gridW * 2 - spaceH)) * 100 + '%'
                });
            } else {
                grid.css({ 
                    width : gridW * 1 - spaceH + 'px',
                    height : gridW * ratio - spaceV + gridTextH + 'px'
                });
                grid.find('.brick-content').css({
                    paddingTop: ((gridW * ratio - spaceV)/(gridW * 1 - spaceH)) * 100 + '%'
                });
            }
        });
    }

    //function double click function 
    UxCB.fnDoubleClick = function(module, where) { return; //(disable - 2022/06/24)
      var moduleUnique = Number(module.data('module-unique'));
      module.on('dblclick', function(e){
        if (module.attr('data-module-id') === 'text') return false;
        if (e.target === 'BUTTON' || e.target.className === 'tools-svg') return false;
        var editBtn = $(this).find('>.module-inside>.module-edit-tools>.edit');
        editBtn.trigger('click');
        event.stopPropagation();
        e.preventDefault();
      });
    }

    UxCB.isColliding = function( $div1, $div2 ) {
      // Div 1 data
      var d1_offset             = $div1.offset();
      var d1_height             = $div1.outerHeight( true );
      var d1_width              = $div1.outerWidth( true );
      var d1_distance_from_top  = d1_offset.top + d1_height;
      var d1_distance_from_left = d1_offset.left + d1_width;

      // Div 2 data
      var d2_offset             = $div2.offset();
      var d2_height             = $div2.outerHeight( true );
      var d2_width              = $div2.outerWidth( true );
      var d2_distance_from_top  = d2_offset.top + d2_height;
      var d2_distance_from_left = d2_offset.left + d2_width;

      var not_colliding = ( d1_distance_from_top < d2_offset.top || d1_offset.top > d2_distance_from_top || d1_distance_from_left < d2_offset.left || d1_offset.left > d2_distance_from_left );

      // Return whether it IS colliding
      return ! not_colliding;
    };

    //function if toolbar not overlap
    UxCB.fnIsModToolsOverlap = function (m) {
      if (m.attr('data-module-id') === 'group') return;
      let mToolbar = m.find('> .module-inside > .module-edit-tools'),
          nextMod = m.next('.module');
      m.on('mouseenter', function(e){
        if (mToolbar.parent().parent().parent().hasClass('module-content')){ 
            let groupToolbar = mToolbar.parent().parent().parent().parent().find('>.module-edit-tools'),
                insideMarginTop = mToolbar.parent()[0].style['marginTop'],
                noOverLapFlag = false;
                
            insideMarginTop = insideMarginTop ? insideMarginTop.replace('px', '') : 0;
            if (insideMarginTop >=-35 && insideMarginTop <= 0) {
                mToolbar.css({'margin-top': -insideMarginTop+'px'})
            }
        
      //     if (insideMarginTop > 40) {
      //       noOverLapFlag = true;
      //     } else if (insideMarginTop >=0 && insideMarginTop < 40) {
      //       noOverLapFlag = mToolbar.offset().top - 40 - Number(insideMarginTop) > groupToolbar.offset().top
      //     } else {
      //       noOverLapFlag = false;
      //     }
                // if (noOverLapFlag) {
                //  if (!mToolbar.hasClass('not-overlap')) mToolbar.addClass('not-overlap');
                // }
          if ( UxCB.isColliding(mToolbar, groupToolbar) ) {
            if (!mToolbar.hasClass('mod-overlap')) { 
              mToolbar.addClass('mod-overlap');
            }
          }
          if ( UxCB.winW < mToolbar.offset().left + mToolbar.width() ) {
            mToolbar.css({'right': 0, 'left':'auto'});
          }
          nextMod = m.next('.module');
          if ( nextMod.length && UxCB.isColliding(mToolbar, nextMod) ) {
            nextMod.css({'opacity':'.2','pointer-events':'none'});
            setTimeout(function () {
                nextMod.css({'opacity':'','pointer-events':''});
            },2000)
          }  
        }
      }).on('mouseleave', function(){ 
        mToolbar.removeClass('mod-overlap').css({'right': '', 'left':''});
        if ( nextMod.length ) {
            nextMod.css({'opacity':'','pointer-events':''});
        }
      })
    }

    //handle toolbar position, when a module from off-screen, 
    UxCB.fnModToolsOffScreen = function(m) {return;
      let modInside = m.find('>.module-inside'),
          modToolbar = modInside.find('>.module-edit-tools'),
          modOffsetTop = modInside.offset().top,
          modOffsetLeft = m.offset().left,
          modMarginTop = modInside[0].style.marginTop; 
      modMarginTop = modMarginTop.replace('px', ''); 
      if ( modOffsetTop < 49 ) { 
        if (!m.hasClass('module-off-screen')) { 
          m.addClass('module-off-screen');
          m.css({'--leftToolbar':modOffsetLeft});
        }
      } else {
        m.removeClass('module-off-screen');
        m.css({'--leftToolbar':''});
      }
      if (m.find('.module').length) {
        m.find('.module').each(function(){
          UxCB.fnModToolsOffScreen($(this))
        })
      }
    }           

    //function load preview container
    UxCB.fnLoadPreviewContainer = function () {
        var content = '',
            editorName = 'classic-editor',
            textareaContent = $('#ux-cb-page-customize-textarea-content');
        if (UxCB.pageContentWrap.is('.tmce-active')) {
            content = tinyMCE.get('content').getContent();
        } else if (UxCB.pageContentWrap.is('.html-active')) {
            content = UxCB.pageContentTextarea.val();
        }

        if (UxCB.blockEditor.length) {
            editorName = 'block-editor';
            if (textareaContent.length) {
                if (textareaContent.val() != '') {
                    content = textareaContent.val();
                }
            }
        } else {
            if (content == '' && textareaContent.length) {
                if (textareaContent.val() != '') {
                    content = textareaContent.val();
                    UxCB.pageContentTextarea.val(content);
                }
            }
        }

        if (content != '') {
            UxCB.pageCustomizePreview.addClass('has-content');
            var postID = $('#post_ID').val();
            $.post(ajaxurl, {
                'action': 'ux_cb_customize_preview_container_ajax',
                'security': ux_cb_security.customize_preview_container_nonce,
                'content': UxCB.fnHtmlEncode(content),
                'postID': postID,
                'editor': editorName
            }).done(function (result) {
                UxCB.pageCustomizePreview.find('> .ux-cb-module-loading').addClass('hidden');
                
                // let isPageBgColor = false,
                //      postType = wp.data.select('core/editor').getCurrentPostType(),
                //      pageBgColor,
                //      pageTextColor;
                // if (postType ==='page') {
                //  if ($('select[name="ux_theme_meta[theme_meta_page_background]"]').length) {
                //      if ($('select[name="ux_theme_meta[theme_meta_page_background]"]').val() === 'static-color') {
                //          isPageBgColor = true;
                //          pageBgColor = $('input[name="ux_theme_meta[theme_meta_page_background_color]"]').val();
                //          pageTextColor = $('input[name="ux_theme_meta[theme_meta_page_text_color]"]').val();
                //          UxCB.pageCustomizePreviewContainer.css({'background-color':pageBgColor});
                //      } 
                //  }
                // } else if(postType ==='ux-portfolio') {
                //  if ($('select[name="ux_theme_meta[theme_meta_portfolio_background]"]').length) {
                //      if ($('select[name="ux_theme_meta[theme_meta_portfolio_background]"]').val() === 'static-color') isPageBgColor = true;
                //  }
                // } 
                if (result == 'not_ux_cb_wrap') {
                    UxCB.pageCustomizeModuleSelector.find('button[data-module-id="text"]').trigger('click', content);
                } else {
                    UxCB.pageCustomizePreviewContainer.html(result);
                    UxCB.module = UxCB.pageCustomizePreviewContainer.find('.module');
                    // UxCB.col1 = UxCB.pageCustomizePreviewContainer.find('.bm-builder').width() / 12;
                    //page module
                    if (UxCB.module.length) {
                        UxCB.module.each(function () {
                            var module = $(this),
                                moduleID = module.data('module-id'),
                                moduleDefault = module.data('default'),
                                moduleUnique = module.data('module-unique'),
                                moduleContent = module.find('> .module-inside > .module-content'),
                                moduleBorder = module.find('> .module-inside > .module-border');
                            
                            //Get existing modules uniqure id
                            if ( moduleUnique ) UxCB.existingModules.push(moduleUnique);
                            
                            UxCB.fnDoubleClick(module, 'preview');
                            UxCB.fnIsModToolsOverlap(module);
                            UxCB.fnModToolsOffScreen(module)

                            if (moduleContent.is('.sub-module-sortable')) UxCB.fnModuleSortable(moduleContent);

                            UxCB.fnModuleHover(module);

                            switch (moduleID) {
                                case 'text':
                                    UxCB.quickTinymcePreviewMode(module, module.find('.text_block_centered'));
                                break;

                              case 'masonry-grid':
                                    if (module.find('.grid-stack').length) UxCB.fnGridStackResize(module.find('.grid-stack'));
                                    break;
                              case 'grid':
                                    UxCB.fnModuleFieldCustomGridLoaded(module);
                                    var masonryList = module.find('.masonry-list');
                                    if (masonryList) {
                                        if (masonryList.isotope()) {
                                            if (masonryList.hasClass('metro-list')) UxCB.fnIsotopeMetro(module.find('.container-masonry'), module.find('.grid-item'));
                                            var layoutMode = 'fitRows';
                                            if (masonryList.hasClass('masonry-auto') || masonryList.hasClass('metro-list')) layoutMode = 'packery';
                                            
                                            masonryList.isotope({
                                                itemSelector: masonryList.find('.grid-item'),
                                                layoutMode: layoutMode,
                                            });
                                            //Module Resize
                                            if (masonryList.hasClass('metro-list')) {
                                                var objResizeObserver = new ResizeObserver(function () { 
                                                    UxCB.fnIsotopeMetro(module.find('.container-masonry'), module.find('.grid-item'));
                                                })
                                                objResizeObserver.observe(module.find('.container-masonry')[0]);
                                            }
        
                                        }
                                    }
                                    break;
                            }

                            if (module.hasClass('col-0')) {
                                var containerWidth = UxCB.pageCustomizePreviewContainer.outerWidth(),
                                    containerMargin = UxCB.pageCustomizePreviewContainer.css('padding-left');
                            }

                            UxCB.fnModEditToolsEvent(module);

                            switch (moduleID) {
                                case 'masonry-grid':
                                    if (moduleDefault) {
                                        $.post(ajaxurl, {
                                            'action': 'ux_cb_module_field_custom_grid_layouts_ajax',
                                            'security': ux_cb_security.custom_grid_layouts_nonce,
                                            'catID': '',
                                            'postID': postID,
                                            'source': 'ux-portfolio',
                                            'taxonomy': 'ux-portfolio-cat',
                                            'moduleUnique': moduleUnique
                                        }).done(function (result) {
                                            var content = $(result),
                                                _moduleContent = UxCB.pageCustomizePreviewContainer.find('[data-module-unique="' + moduleUnique + '"] > .module-inside > .module-content'),
                                                cellHeight = UxCB.fnGridstackCellHeight(_moduleContent, 20);

                                            _moduleContent.html(result);
                                            // _moduleContent.find('.grid-stack').gridstack({
                                            //     verticalMargin: 20,
                                            //     width: UxCB.gridstackColumns,
                                            //     cellHeight: cellHeight,
                                            //     resizable: {
                                            //         handles: 'e, se, s, sw, w'
                                            //     }
                                            // });
                                            var _grid = _moduleContent.find('.grid-stack');
                                            GridStack.init({
                                                verticalMargin: 20,
                                                column: UxCB.gridstackColumns,
                                                cellHeight: cellHeight,
                                                resizable: {
                                                    handles: 'e, se, s, sw, w'
                                                }
                                                }, _grid)
                                        });
                                    } else {
                                        if (module.find('.grid-stack').length) {
                                            UxCB.fnGridStackResize(module.find('.grid-stack'));
                                        }
                                    }
                                    break;
                                case 'grid':
                                    UxCB.fnModuleFieldCustomGridLoaded(module);
                                    break;
                                case 'single-image':
                                    var embed = module.find('.single-image-embed');
                                    if (embed.length) {
                                        UxCB.fnModuleSingleImageEmbed(embed);
                                    }
                                    break;
                            }
                        });
                        UxCB.fnModuleRefreshSort();
                        
                        // Save initial state for undo/redo
                        setTimeout(function() {
                            UxCB.history.saveState();
                            // Trigger event for auto-save to capture initial content
                            UxCB.doc.trigger('ux-cb-preview-loaded');
                        }, 200);
                    }
                }
            });
        } else {
            UxCB.pageCustomizePreview.find('> .ux-cb-module-loading').addClass('hidden');
            UxCB.pageCustomizePreview.removeClass('has-content');
            UxCB.pageCustomizePreviewContainer.html('');
            UxCB.pageCustomizeModuleSelector.addClass('fadein');
            setTimeout(function () {
                UxCB.pageCustomizeModuleSelector.addClass('on');
            }, 500);
            setTimeout(function () {
                UxCB.pageCustomizeModuleSelector.find('h1').addClass('fadein');
            }, 1000);
            // Trigger event even when no content
            UxCB.doc.trigger('ux-cb-preview-loaded');
        }
    }

    //function live mode quick eidtor tinymce 
    UxCB.quickTinymcePreviewMode = function(module, text_block){ return;
        let moduleInside = module.find('> .module-inside'),
                    moduleUnique = module.attr('data-module-unique'),
          mToolbar = module.find('.module-edit-tools'),
                    moduleShortcode = moduleInside.find('> .module-shortcode'),
                    moduleShortcodeHtml = moduleShortcode.html(),
                    moduleCol = module.attr('data-module-col'),
                    textId = text_block.attr('id'),
                    oldTinymceContent,
                    timeoutMark,
          builderWrap = module.parents('.bm-builder'),
          previewBtn = UxCB.pageCustomizeTools.find('#ux-cb-page-options-preview'),
          saveBtn = UxCB.pageCustomizeTools.find('#ux-cb-page-options-save');
            UxCB.wpEditorInit(textId, {
            tinymce: { 
              wpautop: false,
              inline:true,
              plugins : 'paste',
              toolbar1: '',
              toolbar2: '',
              toolbar:false,
              content_style: '',
              setup: function(editor) {
                editor.on('focus', function(e) { 
                    oldTinymceContent = editor.getContent();
              mToolbar.css({'display':'none'}); 
              if (builderWrap.length) { 
                  builderWrap.css({'pointer-events':'none'});
              }
                });
            editor.on('blur', function(){
              mToolbar.css({'display':''}); 
              if (builderWrap.length) { 
                  builderWrap.css({'pointer-events':''});
              }
              $(saveBtn).add(previewBtn).css({'pointer-events':'none','opacity':'.3'});
                    // clearTimeout(timeoutMark);
                    // timeoutMark = setTimeout(function(){
                        let tinymceContent = editor.getContent(); 
                        if (oldTinymceContent === undefined || tinymceContent === oldTinymceContent) {
                            $(saveBtn).add(previewBtn).css({'pointer-events':'','opacity':''});
                            return;
                        }
                        moduleShortcodeHtml = '[ux_cb_text unique="' + moduleUnique + '" col="' + moduleCol + '"]' + tinymceContent + '[/ux_cb_text]';
                          $.post(ajaxurl, {
                        'action': 'ux_cb_ajax_save_module_field',
                        'security': ux_cb_security.save_module_field_nonce,
                        'value': tinymceContent,
                        'field': 'eidtor-content',
                        'unique': moduleUnique
                      }).done(function () {
                        moduleShortcode.html(moduleShortcodeHtml);
                  // UxCB.pageCustomizeTools.find('button#ux-cb-page-options-save').trigger('click');
                      }).always(function() { 
                  $(saveBtn).add(previewBtn).css({'pointer-events':'','opacity':''}); 
                      });
                  // },200)
                });
              }
            },
            mediaButtons: false,
          });
    }

    //function module single image embed
    UxCB.fnModuleSingleImageEmbed = function (embed) {
        var embedSrc = embed.attr('datasrc'),
            svgColor = embed.attr('data-color'),
            svgColorMouseover = embed.attr('data-color-mouseover'),
            svgColorFill = embed.attr('data-color-fill'),
            svgColorMouseoverFill = embed.attr('data-color-mouseover-fill'),
            svgWidth = embed.attr('data-width');

        $.get(embedSrc, 'html').done(function (result) {
            var svg = $(result).find('svg');
            if(svgColorFill){
                svg.find('path').css('stroke', svgColor).css('fill', svgColorFill);
                svg.find('rect').css('stroke', svgColor).css('fill', svgColorFill);
                svg.find('circle').css('stroke', svgColor).css('fill', svgColorFill);
                svg.find('ellipse').css('stroke', svgColor).css('fill', svgColorFill);
                svg.find('line').css('stroke', svgColor).css('fill', svgColorFill);
                svg.find('polyline').css('stroke', svgColor).css('fill', svgColorFill);
                svg.find('polygon').css('stroke', svgColor).css('fill', svgColorFill);
            }
            
            svg.on('mouseenter', function () {
                svg.find('path').css('stroke', svgColorMouseover).css('fill', svgColorMouseoverFill);
                svg.find('rect').css('stroke', svgColorMouseover).css('fill', svgColorMouseoverFill);
                svg.find('circle').css('stroke', svgColorMouseover).css('fill', svgColorMouseoverFill);
                svg.find('ellipse').css('stroke', svgColorMouseover).css('fill', svgColorMouseoverFill);
                svg.find('line').css('stroke', svgColorMouseover).css('fill', svgColorMouseoverFill);
                svg.find('polyline').css('stroke', svgColorMouseover).css('fill', svgColorMouseoverFill);
                svg.find('polygon').css('stroke', svgColorMouseover).css('fill', svgColorMouseoverFill);
            }).on('mouseleave', function () {
                svg.find('path').css('stroke', svgColor).css('fill', svgColorFill);
                svg.find('rect').css('stroke', svgColor).css('fill', svgColorFill);
                svg.find('circle').css('stroke', svgColor).css('fill', svgColorFill);
                svg.find('ellipse').css('stroke', svgColor).css('fill', svgColorFill);
                svg.find('line').css('stroke', svgColor).css('fill', svgColorFill);
                svg.find('polyline').css('stroke', svgColor).css('fill', svgColorFill);
                svg.find('polygon').css('stroke', svgColor).css('fill', svgColorFill);
            });

            if (Number(svgWidth)) {
                svg.width(svgWidth).height('auto');
            }

            embed.after(svg);
            embed.remove();
        });
    }

    //function module selector tools clone
    UxCB.fnModuleSelectorToolsClone = function (target, direction) {
        var moduleSelector = UxCB.pageCustomizeTemplatesSelector.clone();

        //page module selector tools
        UxCB.moduleSelectorTools = moduleSelector.find('.module-selector-tools');
        if (UxCB.moduleSelectorTools.length) {
            if (target.is('.module-content') || target.parent().is('.module-content')) {
                UxCB.moduleSelectorTools.find('button.ux-cb-module-group-selector').remove();
            }
            UxCB.moduleSelectorTools.find('button').each(function () {
                var btn = $(this);

                UxCB.fnModuleSelectorButton(btn);
            });
        }

        if (target.length) {
            switch (direction) {
                case 'before':
                    target.before(moduleSelector.find('.item'));
                    break;
                case 'after':
                    target.after(moduleSelector.find('.item'));
                    break;
                case 'append':
                    target.append(moduleSelector.find('.item'));
                    break;
            }
        }

    }

    //function module get attribute
    UxCB.fnGetModuleAttr = function (module) {
        if (module) {
            var moduleAttr = [];

            moduleAttr.id = module.attr('data-module-id');
            moduleAttr.col = module.attr('data-module-col');
            moduleAttr.unique = module.attr('data-module-unique');
            moduleAttr.content = module.find('> .module-inside > .module-content');

            return moduleAttr;
        }
    }

    //function module refresh sort
    UxCB.fnModuleRefreshSort = function (container) {
        container = container || UxCB.pageCustomizePreviewContainer.find('.bm-builder');

        var containerWidth = container.width(),
            containerModuleWidthSum = 0,
            modules = container.find('> .module'),
            moduleRowNum = 0,
            groupModules = container.find('[data-module-id="group"]');

        container.find('.module-change-row').remove();
        container.removeClass('relative');

        if (groupModules.length) {
            container.addClass('relative');
        }

        //itemSelector.remove();
        if (modules.length) {
            modules.each(function (index) {
                var module = $(this),
                    moduleContent = module.find('> .module-inside > .module-content'),
                    moduleBorder = module.find('> .module-inside > .module-border'),
                    moduleWidth = module.width(),
                    moduleCol = Number(module.attr('data-module-col')),
                    buttonMoveUp = module.find('> .module-inside > .module-edit-tools > .move-up'),
                    buttonMoveDown = module.find('> .module-inside > .module-edit-tools > .move-down'),
                    moduleOffsetNumber = 0,
                    moduleOffset = module.attr('class').match(/col-offset-[1-9][0-9]?/);

                if (moduleOffset) {
                    switch (moduleOffset[0]) {
                        case 'col-offset-1':
                            moduleOffsetNumber = 1;
                            break;
                        case 'col-offset-2':
                            moduleOffsetNumber = 2;
                            break;
                        case 'col-offset-3':
                            moduleOffsetNumber = 3;
                            break;
                        case 'col-offset-4':
                            moduleOffsetNumber = 4;
                            break;
                        case 'col-offset-5':
                            moduleOffsetNumber = 5;
                            break;
                        case 'col-offset-6':
                            moduleOffsetNumber = 6;
                            break;
                        case 'col-offset-7':
                            moduleOffsetNumber = 7;
                            break;
                        case 'col-offset-8':
                            moduleOffsetNumber = 8;
                            break;
                        case 'col-offset-9':
                            moduleOffsetNumber = 9;
                            break;
                        case 'col-offset-10':
                            moduleOffsetNumber = 10;
                            break;
                        case 'col-offset-11':
                            moduleOffsetNumber = 11;
                            break;
                    }
                }

                module.removeClass('ux-first-mod-row');
                containerModuleWidthSum = containerModuleWidthSum + moduleCol + moduleOffsetNumber;

                if (containerModuleWidthSum > 12 || index == 0 || moduleCol == 0) {
                    /*UxCB.fnModuleSelectorToolsClone(module, 'before');*/
                    module.addClass('ux-first-mod-row');
                    moduleRowNum++;
                    if (container.is('.bm-builder')) {
                        var moduleChangeRow = $('<div class="module-change-row" data-row="' + moduleRowNum + '"></div>');
                        container.append(moduleChangeRow);
                        moduleChangeRow.width(UxCB.winW);
                        moduleChangeRow.css({
                            'margin-left': -(UxCB.winW - container.width()) / 2 + 'px'
                        });
                    }
                }
                if (containerModuleWidthSum > 12) {
                    containerModuleWidthSum = 0 + moduleCol + moduleOffsetNumber;
                }
                if (moduleCol == 0) {
                    containerModuleWidthSum = 12;
                }
                if (index == 0) {
                    buttonMoveUp.addClass('hidden');
                } else {
                    buttonMoveUp.removeClass('hidden');
                }

                if (index == modules.length - 1) {
                    buttonMoveDown.addClass('hidden');
                } else {
                    buttonMoveDown.removeClass('hidden');
                }

                module.attr({
                    'data-index': index,
                    'data-row': moduleRowNum
                });

                if (moduleContent.find('> .module').length) {
                    moduleContent.removeClass('no-content');
                    UxCB.fnModuleRefreshSort(moduleContent);
                } else {
                    if (module.is('.has-droppable')) {
                        moduleContent.addClass('no-content');
                    }
                }

                /*if(module.is('.has-droppable')){
                    moduleContent.find('> .item.selector').remove();
                    UxCB.fnModuleSelectorToolsClone(moduleContent, 'append');
                }*/

                if (moduleBorder.is(':visible')) {
                    moduleBorder.css('visibility', 'hidden');
                }
            });

            if (container.is('.bm-builder')) {
                UxCB.fnModuleChangeRow(container);
            }

        } else {
            if (!container.is('.module-content')) {
                UxCB.pageCustomizePreview.removeClass('has-content');
                UxCB.pageCustomizeModuleSelector.addClass('fadein');
                UxCB.pageCustomizeModuleSelector.find('button').removeAttr('style');
                setTimeout(function () {
                    UxCB.pageCustomizeModuleSelector.addClass('on');
                }, 500);
                setTimeout(function () {
                    UxCB.pageCustomizeModuleSelector.find('h1').addClass('fadein');
                }, 1000);
            }
        }
    }

    UxCB.fnModuleUniverColor = function (bmUniverColor, sectionFrontcolor, sectionBackcolor) {
        UxCB.pageCustomizePreviewContainer.css('background-color', sectionBackcolor);
        bmUniverColor.html('.ux-cb-customize-preview-container *{ color:' + sectionFrontcolor + '!important; border-color:' + sectionFrontcolor + '!important;fill:' + sectionFrontcolor + '!important;}.ux-cb-customize-preview-container *:before{ color:' + sectionFrontcolor + '!important; border-color:' + sectionFrontcolor + '!important;}.ux-cb-customize-preview-container *:after { color:' + sectionFrontcolor + '!important; border-color:' + sectionFrontcolor + '!important;}');
    }

    //function module 
    UxCB.fnModuleChangeRow = function (container) {
        var moduleChangeRow = $('div.module-change-row');
        if (moduleChangeRow.length) {
            var rowTop = 0;

            UxCB.pageCustomizePreviewContainer.removeAttr('style');
            moduleChangeRow.each(function () {
                var row = $(this),
                    rowNum = row.attr('data-row'),
                    rowHeight = 0,
                    targetModules = container.find('> .module[data-row="' + rowNum + '"]');

                row.attr({
                    'data-frontcolor': '',
                    'data-backcolor': '',
                });

                if (targetModules.length) {
                    targetModules.each(function () {
                        var module = $(this),
                            moduleIndex = module.attr('data-index'),
                            moduleChangeColor = module.attr('data-change-color'),
                            moduleForegroundColor = module.attr('data-frontcolor'),
                            moduleBackgroundColor = module.attr('data-backcolor'),
                            moduleHeight = $(this).height();

                        if (moduleHeight > rowHeight) {
                            rowHeight = moduleHeight;
                        }

                        if (moduleChangeColor == 'on') {
                            if (row.attr('data-frontcolor') == '') {
                                row.attr({
                                    'data-frontcolor': moduleForegroundColor,
                                    'data-backcolor': moduleBackgroundColor,
                                    'data-module': moduleIndex
                                });
                            }
                        }
                    });

                    $(this).height(rowHeight).css('top', rowTop + 'px');
                    rowTop = rowTop + rowHeight;
                }
            });

            var bmUniverColor = $('#bm-univer-color');
            if (!bmUniverColor.length) {
                bmUniverColor = $('<style type="text/css" media="screen" id="bm-univer-color"></style>');
                $('head').append(bmUniverColor);
            }
            bmUniverColor.html(' ');

            moduleChangeRow.each(function () {
                var thisSection = $(this),
                    sectionBackcolor = thisSection.attr('data-backcolor'),
                    sectionFrontcolor = thisSection.attr('data-frontcolor'),
                    sectionPosition = 0.5;

                setTimeout(function () {
                    thisSection.waypoint({
                        handler: function (direction) {
                            if (direction == 'down') {
                                UxCB.fnModuleUniverColor(bmUniverColor, sectionFrontcolor, sectionBackcolor);

                                if (!thisSection.is('[data-module]')) {
                                    UxCB.pageCustomizePreviewContainer.removeAttr('style');
                                    bmUniverColor.html('');
                                }
                                thisSection.prev().removeAttr('style');

                            } else if (direction == 'up') {
                                if (!thisSection.prev().is('[data-module]') && !thisSection.prev()) {
                                    UxCB.pageCustomizePreviewContainer.removeAttr('style');
                                    bmUniverColor.html('');
                                }
                            }

                        },
                        offset: function () {
                            var height = Waypoint.viewportHeight() * sectionPosition;
                            return height;
                        },
                        context: UxCB.pageCustomizePreviewContainer
                    });

                    thisSection.waypoint({
                        handler: function (direction) {
                            if (direction == 'down') {
                                if (!thisSection.next().is('[data-module]') && !thisSection.next()) {
                                    UxCB.pageCustomizePreviewContainer.removeAttr('style');
                                    bmUniverColor.html('');
                                }
                            } else if (direction == 'up') {
                                UxCB.fnModuleUniverColor(bmUniverColor, sectionFrontcolor, sectionBackcolor);

                                if (!thisSection.is('[data-module]')) {
                                    UxCB.pageCustomizePreviewContainer.removeAttr('style');
                                    bmUniverColor.html('');
                                }
                            }
                        },
                        offset: function () {
                            //var height = Waypoint.viewportHeight() - (thisSection.height() + (Waypoint.viewportHeight() * (sectionPosition - 0.2)));
                            var height = Waypoint.viewportHeight() - (thisSection.height() + (Waypoint.viewportHeight() * (40 / 100)));
                            return height;
                        },
                        context: UxCB.pageCustomizePreviewContainer
                    });
                }, 100);
            });
        }
    }

    //function module save(click save in a module)
    UxCB.fnModuleSave = function () {
        UxCB.modalSave.on('click', function () {
            var moduleUnique = UxCB.modal.attr('data-module-unique'),
                module = UxCB.pageCustomizePreviewContainer.find('.module[data-module-unique="' + moduleUnique + '"]'),
                moduleID = module.data('module-id'),
                moduleCol = Number(module.attr('data-module-col')),
                moduleInside = module.find('> .module-inside'),
                moduleContent = moduleInside.find('> .module-content'),
                moduleShortcode = moduleInside.find('> .module-shortcode'),
                moduleShortcodeHtml = moduleShortcode.html(),
                moduleShortcodeTag = module.data('module-shortcodetag'),
                moduleGroupShortcodeContent = '',
                textSave = UxCB.modalSave.data('save'),
                textSaving = UxCB.modalSave.data('saving'),
                textSaved = UxCB.modalSave.data('saved'),
                postID = $('#post_ID').val(),
                newFieldArray = [],
                thisLayoutMap = false,
                groupFields = [],
                openDivide = false;

            if (UxCB.modal.find('table.ux-cb-module-slider-slide-group[data-section-mod="template"]')) {
                UxCB.modal.find('table.ux-cb-module-slider-slide-group[data-section-mod="template"] [name]').removeAttr('name');
            }
            
            if (!module.hasClass('module-id-'+moduleUnique)) module.addClass('module-id-'+moduleUnique);

            var fieldTextGroup = $('.ux-cb-module-field-text-group');

            if (fieldTextGroup.length) {
                fieldTextGroup.each(function () {
                    if (fieldTextGroup.is(':visible')) {
                        var applyTextGroup = $(this).find('button.textGroupApply');
                        applyTextGroup.trigger('click');
                    }
                });
            }

            UxCB.modal.find('input[name]').each(function () {
                let item = $(this);
                if (item.is('[type="number"]')) {
                    if (item.val() == '') {
                        // item.val('0');
                    }
                }
            });

            var fields = UxCB.modal.find('[name]').serializeArray();
            UxCBModules[moduleUnique] = fields; 

            if (moduleID == 'masonry-grid') {
                var galleryLists = UxCB.modal.find('.ux-cb-module-field-gallery-lists');
                if(galleryLists.find('.grid-stack > .grid-stack-item').length){
                    thisLayoutMap = $.map(galleryLists.find('.grid-stack > .grid-stack-item'), function (el) {
                        el = $(el);
                        var node = el.data('_gridstack_node');
                        var post_id = el.attr('data-postid');
                        return {
                            x: node.x,
                            y: node.y,
                            width: node.width,
                            height: node.height,
                            post_id: post_id
                        };
                    });
                } else {
                    thisLayoutMap = false;
                }
            } else if (moduleID == 'grid') {

            } else if (moduleID == 'button' || moduleID == 'ux-cb-fonts-definition' || moduleID == 'social-media' || moduleID == 'contact-form' || moduleID == 'accordion' || moduleID == 'group') {
                var buttonfields = {};
                buttonfields.value = {};

                var tabSectionSettingsContent = UxCB.modalBody.find('.ux-cb-module-field-region-content[id="item-settings"]');
                tabSectionSettingsContent.find('[name]').remove();

                UxCB.modalBody.find('ul.ux-cb-module-field-items').find('> li').each(function (index) {
                    var itemFieldInput = $(this).find('[name]');
                    var itemFields = {};

                    buttonfields.value[index] = {};

                    itemFieldInput.each(function (i) {
                        var fieldName = $(this).attr('name');

                        buttonfields.value[index][i] = {};
                        buttonfields.value[index][i].name = fieldName;
                        buttonfields.value[index][i].value = $(this).val();

                        $.each(fields, function (index, field) {
                            if (field['name'] == fieldName) {
                                fields[index]['name'] = '';
                            }
                        });
                    });
                });
                
                switch (moduleID) {
                    case 'ux-cb-fonts-definition':
                        buttonfields.name = '_ux_cb_module_fonts_items';
                        break;
                    case 'social-media':
                        buttonfields.name = '__ux_cb_module_social_media_link_items';
                        var pushArray = {};
                        pushArray.name = '__ux_cb_module_social_media_share';
                        pushArray.value = [];
                        newFieldArray.push(pushArray);
                        break;
                    case 'contact-form':
                        buttonfields.name = '_ux_cb_module_contact_form_items';
                        break;
                    case 'accordion':
                        buttonfields.name = '_ux_cb_module_accordion_items'
                        break;
                    case 'group':
                        buttonfields.name = '_ux_cb_module_group_bgslider_items'
                        break;    
                    default:
                        buttonfields.name = '_ux_cb_module_button_items';
                        break;
                }

                fields.push(buttonfields);
            } else if (moduleID == 'group') {
                var moduleChangeColor = UxCB.modal.find('input[name="__ux_cb_module_group_change_color_scroll_in"]'),
                    moduleForegroundColor = UxCB.modal.find('input[name="__ux_cb_module_group_change_frontcolor"]'),
                    moduleBackgroundColor = UxCB.modal.find('input[name="__ux_cb_module_group_change_backcolor"]'),
                    moduleDataIndex = module.attr('data-index'),
                    moduleDataRow = module.attr('data-row'),
                    moduleChangeRow = $('div.module-change-row[data-row="' + moduleDataRow + '"]');

                module.attr({
                    'data-change-color': moduleChangeColor.val(),
                    'data-frontcolor': moduleForegroundColor.val(),
                    'data-backcolor': moduleBackgroundColor.val()
                });

                moduleChangeRow.attr({
                    'data-frontcolor': moduleForegroundColor.val(),
                    'data-backcolor': moduleBackgroundColor.val(),
                    'data-module': moduleDataIndex
                });
            }
            
            moduleInside.removeClass('module-line');
            if (UxCB.modal.find('input#__ux_cb_module_base_divide').length) {
                if (UxCB.modal.find('input#__ux_cb_module_base_divide').val() == 'on') {
                    openDivide = true;
                    moduleInside.addClass('module-line');
                    moduleInside.removeAttr('style');
                }
            }

            
            let radiusArr = [] // handel multiple inputs like border radius
            $.each(fields, function (index, field) {
                
                switch (moduleID) {
                    case 'text':
                        if (field['name'] == '__ux_cb_module_content') {
                            if (UxCB.modal.find('#wp-__ux_cb_module_content-wrap').length) {
                                let textTinymce = UxCB.modal.find('#wp-__ux_cb_module_content-wrap');
                                let tinymceContent = tinymce.get('__ux_cb_module_content').getContent();
                                if (textTinymce.hasClass('html-active')) {
                                    tinymceContent = textTinymce.find('.regular-textarea').val();
                                }
                              fields[index]['value'] = tinymceContent;
                              moduleShortcodeHtml = '[' + moduleShortcodeTag + ' unique="' + moduleUnique + '" col="' + moduleCol + '"]' + tinymceContent + '[/' + moduleShortcodeTag + ']';
                              moduleShortcode.html(moduleShortcodeHtml);
                            }
                        }
                        break;

                }

                switch (field['name']) { 
                    case '__ux_cb_module_base_divide_upper_line':
                        moduleInside.removeClass('module-top-line');
                        if (openDivide) {
                            if (field['value'] == 'on') {
                                moduleInside.addClass('module-top-line');
                            }
                        }
                        break;
                        
                    case '__ux_cb_module_base_divide_lower_line':
                        moduleInside.removeClass('module-bottom-line');
                        if (openDivide) {
                            if (field['value'] == 'on') {
                                moduleInside.addClass('module-bottom-line');
                            }
                        }
                        break;
                        
                    case '__ux_cb_module_base_divide_border_width':
                        if (openDivide) {
                            moduleInside.css('--line-border', field['value'] + 'px');
                        }
                        break;
                        
                    case '__ux_cb_module_base_divide_line_color':
                        if (openDivide) {
                            moduleInside.css('--line-color', field['value']);
                        }
                        break;

                    case '__ux_cb_module_top_padding':
                        if (field['value'] == '') {
                            field['value'] = '0';
                        }
                        moduleContent.parent('.module-inside').css('margin-top', field['value'] + 'px');
                        module.attr('data-padding-top', field['value']);
                        break;

                    case '__ux_cb_module_top_padding_mobile':
                        module.attr('data-padding-top-mobile', field['value']);
                        break;

                    case '__ux_cb_module_top_padding_tablet':
                        module.attr('data-padding-top-tablet', field['value']);
                        break;    

                    case '__ux_cb_module_bottom_padding':
                        if (field['value'] == '') {
                            field['value'] = '0';
                        }
                        moduleContent.parent('.module-inside').css('margin-bottom', field['value'] + 'px');
                        module.attr('data-padding-bottom', field['value']);
                        break;

                    case '__ux_cb_module_bottom_padding_mobile':
                        module.attr('data-padding-bottom-mobile', field['value']);
                        break;

                    case '__ux_cb_module_bottom_padding_tablet':
                        module.attr('data-padding-bottom-tablet', field['value']);
                        break;

                    case '__ux_cb_module_offset_base':
                        module.attr('class', module.attr('class').replace(/(.*)col-offset-[0-9](.*)/, '$1$2')).addClass(field['value']);
                        break;

                    case '__ux_cb_module_group_object_align':
                        switch (field['value']) {
                            case 'top':
                                moduleContent.removeClass('row-middle row-bottom row-equal_spacing_v').addClass('row-top');
                                break;
                            case 'middle':
                                moduleContent.removeClass('row-top row-bottom row-equal_spacing_v').addClass('row-middle');
                                break;
                            case 'bottom':
                                moduleContent.removeClass('row-middle row-top row-equal_spacing_v').addClass('row-bottom');
                                break;
                            case 'equal_spacing_v':
                                moduleContent.removeClass('row-middle row-top row-bottom').addClass('row-equal_spacing_v');
                                break;
                        }
                        break;

                    case '__ux_cb_module_group_object_align_h':
                        switch (field['value']) {
                            case 'left':
                                moduleContent.removeClass('row-center row-right row-equal_spacing_h').addClass('row-left');
                                break;
                            case 'center':
                                moduleContent.removeClass('row-left row-right row-equal_spacing_h').addClass('row-center');
                                break;
                            case 'right':
                                moduleContent.removeClass('row-center row-left row-equal_spacing_h').addClass('row-right');
                                break;
                            case 'equal_spacing_h':
                                moduleContent.removeClass('row-center row-left row-right').addClass('row-equal_spacing_h');
                                break;
                        }
                        break;

                    case '__ux_cb_module_group_height_type':
                        switch (field['value']) { 
                            case 'screen_height': 
                                var heightVaule = $('select[id="__ux_cb_module_group_screen_height_0"]').val();
                                if (heightVaule) {
                                    moduleContent.css('min-height', heightVaule + 'vh'); 
                                }
                                break;
                            case 'number':
                                var heightVaule = $('input[id="__ux_cb_module_group_screen_height_number_0"]').val();
                                if (heightVaule) {
                                    moduleContent.css('min-height', heightVaule + 'px'); 
                                }
                                break;
                            case 'auto':
                                moduleContent.css({
                                    'height': 'auto',
                                    'min-height': '20px'
                                });
                                break;
                        }
                        break;

                    case '__ux_cb_module_group_background':
                        var thisBgColor = 'transparent';
                        if (field['value'] == 'background_color') {
                            var thisBgColor = $('input[name="__ux_cb_module_group_bg_color"]').val();
                        }
                        break;

                    case '__ux_cb_module_group_fullwidth':
                        moduleContent.removeClass('bm-force-full');
                        if (field['value'] == 'on') {
                            moduleContent.addClass('bm-force-full');
                        }
                        break;

                    case '__ux_cb_module_group_disable_gap':
                        module.removeClass('bm-wrap-no-gap');
                        if (field['value'] == 'on') {
                            module.addClass('bm-wrap-no-gap');
                        }
                        break;

                    case '__ux_cb_module_border_radius':
                        if (field['value'] === 'on') moduleInside.addClass('has-corner-radius');
                        else moduleInside.removeClass('has-corner-radius');
                        break;

                    case '__ux_cb_module_border_radius_numbers':
                        let radiusVauleItem = 0;
                        if (field['value'] === '') field['value'] = 0;
                        radiusVauleItem = field['value'] + 'px';
                        if (field['value'] >= 9999) radiusVauleItem = '100%';
                        radiusArr.push(radiusVauleItem);
                        if (radiusArr.length > 3) moduleInside.css({'--cornerRadius': radiusArr.toString().replace(/,/g, ' ')});
                        break;
                }

                if (field['name'] == '__ux_cb_module_slider_text_color' || field['name'] == '__ux_cb_module_slider_page_number_color' || field['name'] == '__ux_cb_module_slider_arrow_color' || field['name'] == '__ux_cb_module_slider_down_color') {
                    if (field['value'] == '') {
                        field['value'] = 'inherit';
                    }
                }

            });
            
            //save to show in live mode, divide spacing and width, they do not work on above switch function because of repeat-filed-name
            if (openDivide) {
                var newFields = [],
                    arrNames = [];
                //handle fileds with repeat name(2-inputs have the same name) 
                for (var i = 0; i<fields.length; i++){
                    var item = fields[i];
                    if (arrNames.indexOf(item["name"]) == -1){
                        arrNames.push(item["name"])
                        newFields.push(item)
                    }
                }
                $.each(newFields, function (index, field) {
                    switch (field['name']) {
                        case '__ux_cb_module_base_divide_width':
                            var _line_width = '100%';
                            if (field['value'] && field['value']!='0') _line_width = field['value'] + 'px';
                            moduleInside.css('--line-width', _line_width); 
                        break;
                        case '__ux_cb_module_base_divide_spacing':
                            moduleInside.css('--line-spacing', field['value'] + 'px'); 
                        break;
                    }
                })
            }

            if (newFieldArray) {
                $.each(newFieldArray, function (index, newField) {
                    fields.push(newField);
                });
            }

            UxCB.modalSave.text(textSaving).attr('disabled', 'disabled');
            $.post(ajaxurl, {
                'action': 'ux_cb_ajax_save_module_fields',
                'security': ux_cb_security.save_module_fields_nonce,
                'moduleID': moduleID,
                'moduleUnique': moduleUnique,
                'moduleFields': fields,
                'postID': postID,
                'moduleShortcode': moduleShortcodeHtml,
                'layoutMap': JSON.stringify(thisLayoutMap),
                'moduleCol': moduleCol
            }).done(function (result) {
                UxCB.modalSave.text(textSaved);
                if (moduleID == 'text') {
                    UxCB.wpEditorRemove(module.find('.text_block_centered').attr('id'));
                }
                if (moduleID == 'group') {
                    moduleContent.find('> *:not(.item)').remove();
                    moduleContent.prepend(result);
                } else {
                    moduleContent.html(result);
                }
                //if is a new module (is not existed in the array), call doubleclick 
                if (UxCB.existingModules.indexOf(Number(moduleUnique)) === -1) {
                    UxCB.existingModules.push(Number(moduleUnique)); 
                    UxCB.fnDoubleClick(module, 'module-save');
                }
                UxCB.fnIsModToolsOverlap(module);
                UxCB.fnModToolsOffScreen(module)

                if (moduleID == 'text') {
                    UxCB.wpEditorRemove();
                    UxCB.quickTinymcePreviewMode(module, $(result).find('.text_block_centered'));
                   UxCB.pageCustomizeTools.find('button#ux-cb-page-options-save').trigger('click');
                }

                setTimeout(function () {
                    UxCB.modalSave.text(textSave).removeAttr('disabled');
                    UxCB.modalClose.trigger('click');

                    switch (moduleID) {
                        case 'masonry-grid':
                            if (moduleContent.find('.grid-stack').length) {
                                UxCB.fnGridStackResize(moduleContent.find('.grid-stack'));
                            }
                            break;
                        case 'grid':
                            UxCB.fnModuleFieldCustomGridLoaded(moduleContent);
                            var modulesIsotope = module.find('.container-masonry'),
                                modulesIsotopeList = modulesIsotope.find('.masonry-list'),
                                layoutMode = 'fitRows';
                            if (modulesIsotopeList.hasClass('masonry-auto') || modulesIsotopeList.hasClass('metro-list')) {
                                layoutMode = 'packery'
                            }
                            if (modulesIsotopeList.hasClass('masonry-auto')) UxCB.fnIsotopeMetro(modulesIsotope, modulesIsotope.find('.grid-item'));
                            var isotope = modulesIsotopeList.isotope({
                                itemSelector: '.grid-item',
                                layoutMode: layoutMode,
                                stagger: 40,
                                hiddenStyle: {
                                    opacity: 0
                                },
                                visibleStyle: {
                                    opacity: 1
                                }
                            });
                            
                            break;
                        case 'single-image':
                            var embed = moduleContent.find('.single-image-embed');
                            if (embed.length) {
                                UxCB.fnModuleSingleImageEmbed(embed);
                            }
                            break;
                    }
                    UxCB.fnModuleRefreshSort();
                    UxCB.wpEditorRemove(UxCB.modal.find('.regular-textarea').attr('id'));
                    
                    // Save state for undo/redo
                    setTimeout(function() {
                        UxCB.history.saveState();
                    }, 100);
                }, 200);
            });
            //moduleShortcode.html(moduleShortcodeHtml); //simplify
        });
    }

    //function array merge fields
    UxCB.fnArrayMergeFields = function (fields) {
        if (fields.constructor === Array) {
            var newFieldArray = [];
            $.each(fields, function (index, field) {
                if (newFieldArray.hasOwnProperty(field['name'])) {
                    var subFields = [];
                    if (newFieldArray[field['name']].constructor === Array) {
                        subFields = newFieldArray[field['name']];
                    } else {
                        subFields.push(newFieldArray[field['name']]);
                    }
                    subFields.push(field['value']);
                    newFieldArray[field['name']] = subFields;
                } else {
                    newFieldArray[field['name']] = field['value'];
                }
            });
            fields = newFieldArray;
        }

        return fields;
    }

    //function module selector button
    UxCB.fnModuleSelectorButton = function (btn) {
        var moduleID = btn.data('module-id');

        if (moduleID == 'group-inside' || moduleID == 'group-outside') {
            btn.on('mouseenter', function () {
                if (UxCB.addModulePrototype) {
                    UxCB.addModulePrototype.find('> .module-inside > .module-border').css('visibility', 'visible');
                }
            }).on('mouseleave', function () {
                if (UxCB.addModulePrototype) {
                    UxCB.addModulePrototype.find('> .module-inside > .module-border').css('visibility', 'hidden');
                }
            });
        }

        btn.on('click', function (event, targetContent) {
            var btnParent = btn.parent(),
                date = new Date(),
                content = UxCB.pageCustomizeTemplates.find('.module[data-module-id="' + moduleID + '"]').clone(),
                postID = $('#post_ID').val();

            if (!UxCB.pageCustomizePreviewContainer.find('.bm-builder').length) {
                UxCB.pageCustomizePreviewContainer.append('<div class="bm-builder"></div>');
            }

            if (moduleID == 'group-inside' || moduleID == 'group-outside') {
                UxCB.addModuleGroupPosition = moduleID;
                if (moduleID == 'group-outside') {
                    setTimeout(function(){
                        btn.siblings('.ux-cb-module-group-selector').css({'display':''});
                    },30)
                } 
                
            } else {
                if (content) {
                    var moduleContent = content.find('> .module-inside > .module-content'),
                        moduleUnique = date.getTime(),
                        moduleShortcode = content.find('> .module-inside > .module-shortcode');
                    var moduleShortcodeHtml = moduleShortcode.html();
                    moduleShortcodeHtml = moduleShortcodeHtml.replace('unique=""', 'unique="' + moduleUnique + '"');

                    if (targetContent && moduleID == 'text') {
                        content.find('.text_block_centered').html(targetContent);
                    }

                    UxCB.fnModuleHover(content);
                    UxCB.fnModEditToolsEvent(content);

                    if (moduleContent.is('.sub-module-sortable')) {
                        UxCB.fnModuleSortable(moduleContent);
                    }

                    content.attr('data-module-unique', moduleUnique);
                    UxCBModules[moduleUnique] = [];

                    if (btnParent.hasClass('module-selector-tools')) {
                        var btnParents = btnParent.parent();
                        btnParents.after(content);
                        btnParents.remove();
                    } else {
                        if (UxCB.addModulePrototype) {
                            var currentModule = UxCB.fnGetModuleAttr(UxCB.addModulePrototype);
                            
                            if (currentModule.id == 'group') {
                                if (UxCB.addModuleGroupPosition) {
                                    if (UxCB.addModuleGroupPosition == 'group-inside') {
                                        currentModule.content.append(content);
                                    } else {
                                        UxCB.addModulePrototype.after(content);
                                    }
                                }
                            } else {
                                UxCB.addModulePrototype.after(content);
                                content.find('.move-out-from-group').removeClass('hidden');
                            }
                        } else {
                            if (UxCB.pageCustomizePreviewContainer.find('.bm-builder').length) {
                                UxCB.pageCustomizePreviewContainer.find('.bm-builder').append(content);
                            }
                            UxCB.pageCustomizePreview.addClass('has-content');
                        }
                        UxCB.pageCustomizeModuleSelector.removeClass('fadein on cross-click').removeAttr('style');
                        UxCB.pageCustomizeModuleSelector.find('h1').removeClass('fadein');
                        UxCB.addModulePrototype = false;
                        UxCB.addModuleGroupPosition = false;
                    }
                    UxCB.fnModuleRefreshSort();
                    
                    // Save state for undo/redo
                    setTimeout(function() {
                        UxCB.history.saveState();
                    }, 100);

                    content.find('.edit').trigger('click', targetContent);

                    moduleShortcode.html(moduleShortcodeHtml);

                    switch (moduleID) {
                        case 'masonry-grid':
                            $.post(ajaxurl, {
                                'action': 'ux_cb_module_field_custom_grid_layouts_ajax',
                                'security': ux_cb_security.custom_grid_layouts_nonce,
                                'catID': '',
                                'postID': postID,
                                'source': 'ux-portfolio',
                                'taxonomy': 'ux-portfolio-cat',
                                'moduleUnique': moduleUnique
                            }).done(function (result) {
                                var content = $(result),
                                    __moduleContent = UxCB.pageCustomizePreviewContainer.find('[data-module-unique="' + moduleUnique + '"] > .module-inside > .module-content'),
                                    cellHeight = UxCB.fnGridstackCellHeight(__moduleContent, 20);

                                __moduleContent.html(result);
                                // __moduleContent.find('.grid-stack').gridstack({
                                //     verticalMargin: 20,
                                //     width: UxCB.gridstackColumns,
                                //     cellHeight: cellHeight,
                                //     resizable: {
                                //         handles: 'e, se, s, sw, w'
                                //     }
                                // });
                                GridStack.init({
                                    verticalMargin: 20,
                                    column: UxCB.gridstackColumns,
                                    cellHeight: cellHeight,
                                    resizable: {
                                        handles: 'e, se, s, sw, w'
                                    }
                                },__moduleContent.find('.grid-stack'))
                            });
                            break;
                        case 'grid':
                            moduleContent = UxCB.pageCustomizePreviewContainer.find('[data-module-unique="' + moduleUnique + '"] > .module-inside > .module-content');
                            UxCB.fnModuleFieldCustomGridLoaded(moduleContent);
                            break;
                    }
                }
            }
        });
    }

    //fn mod edit tools event
    UxCB.fnModEditToolsEvent = function (m) {
        var mET = m.find('> .module-inside > .module-edit-tools'),
            bS = mET.find('> button');

        //tooltip
        // mET.find('[data-toggle="tooltip"]').tooltip({
        //     delay: {
        //         "show": 300,
        //         "hide": 100
        //     }
        // });

        bS.each(function () {
            var b = $(this);

            // b.on('mouseenter', function () {
            //     var mTI = m.find('> .module-inside > .module-border > .text-info');
            //     mTI.addClass('hidden');
            // });

            if (b.hasClass('increase')) {
                UxCB.fnModEditToolCrease(b, 'in');
            }
            if (b.hasClass('decrease')) {
                UxCB.fnModEditToolCrease(b, 'de');
            }
            // if (b.hasClass('offset-left-right')) {
            //     UxCB.fnModEditToolOffset(b, m, 'left-right');
            // }
            if (b.hasClass('offset-left')) {
                UxCB.fnModEditToolOffset(b, m, 'left');
            }
            if (b.hasClass('offset-right')) {
                UxCB.fnModEditToolOffset(b, m, 'right');
            }
            if (b.hasClass('spacer-top-bottom')) {
                UxCB.fnModEditToolSpacer(b, m, 'top-bottom');
            }
            if (b.hasClass('increase-spacer-bottom')) {
                UxCB.fnModEditToolSpacer(b, m, 'in-bottom');
            }
            if (b.hasClass('decrease-spacer-bottom')) {
                UxCB.fnModEditToolSpacer(b, m, 'de-bottom');
            }
            if (b.hasClass('increase-spacer-top')) {
                UxCB.fnModEditToolSpacer(b, m, 'in-top');
            }
            if (b.hasClass('decrease-spacer-top')) {
                UxCB.fnModEditToolSpacer(b, m, 'de-top');
            }
            if (b.hasClass('move-up')) {
                UxCB.fnModEditToolMove(b, 'up');
            }
            if (b.hasClass('move-down')) {
                UxCB.fnModEditToolMove(b, 'down');
            }
            if (b.hasClass('edit')) {
                UxCB.fnModEditToolEdit(b);
            }
            if (b.hasClass('group-save-layout')) {
                UxCB.fnModEditToolSaveLayouts(b);
            }
            if (b.hasClass('clone')) {
                UxCB.fnModEditToolClone(b, m);
            }
            if (b.hasClass('trash')) {
                UxCB.fnModEditToolTrash(b);
            }
            if (b.hasClass('add-module')) {
                UxCB.fnModEditToolAddMod(b);
            }
            if (b.hasClass('move-out-from-group')) {
                if (m.parent().is('.module-content')) {
                    b.removeClass('hidden');
                } else {
                    b.addClass('hidden');
                }
                UxCB.fnModEditToolMoveOutGroup(b, m);
            }
            if (b.hasClass('show-more')) {
                UxCB.fnModEditToolShowMore(b);
            }
        });
    }

    //fn edit tool move out from group
    UxCB.fnModEditToolMoveOutGroup = function (b, m) {
        b.on('click', function () {
            var mG = m.parent().parent().parent();
            mG.after(m);
            
            // Save state for undo/redo
            setTimeout(function() {
                UxCB.history.saveState();
            }, 100);
        });

    }

    //fn edit tool offset event
    UxCB.fnModEditToolOffset = function (b, m, e) {
        b.on('click', function () {
            var bP = b.parent(),
                cN = 'col-offset-',
                oC = Number(m.attr('data-offset')),
                mU = m.data('module-unique'),
                oOC = oC;
                // mLeft = 0;

            switch (e) {
                // case 'left-right':
                //     bP.find('> [class*="offset"]').removeClass('hidden');
                //     b.addClass('hidden');
                //     break;
                case 'left':
                    if (oC > 0) {
                        m.removeClass(cN + oC);
                        oC--;
                        m.addClass(cN + oC);
                        // mLeft += UxCB.col1;
                        // if ( mLeft <= (0 - UxCB.col1) ) mLeft = 0 - UxCB.col1;
                        // bP.css({'margin-left': mLeft+'px)'})
                    }
                    break;
                case 'right':
                    if (oC < 11) {
                        m.removeClass(cN + oC);
                        oC++;
                        m.addClass(cN + oC);
                        // mLeft -= UxCB.col1;
                        // if ( mLeft >= (UxCB.col1 * 11) ) mLeft = UxCB.col1 * 11;
                        // bP.css({'margin-left': mLeft+'px)'})
                    }
                    break;
            }

            if (e != 'left-right') {
                m.attr('data-offset', oC);
                if (oOC != oC) {
                    $.post(ajaxurl, {
                        'action': 'ux_cb_ajax_save_module_field',
                        'security': ux_cb_security.save_module_field_nonce,
                        'value': oC,
                        'field': 'offset',
                        'unique': mU
                    });
                    
                    // Save state for undo/redo
                    setTimeout(function() {
                        UxCB.history.saveState();
                    }, 100);
                }
            }
        });
    }

    //fn edit tool spacer event
    UxCB.fnModEditToolSpacer = function (b, m, e) {
        b.on('click', function () {
        var bP = b.parent(),
            mI = m.find('> .module-inside'),
            mU = m.data('module-unique'),
            sMT = mI.css('margin-top') || 0,
            sMB = mI.css('margin-bottom') || 0,
            sMTm = Number(m.attr('data-padding-top-mobile')) || 0,
            sMBm = Number(m.attr('data-padding-bottom-mobile')) || 0,
            sMTt = Number(m.attr('data-padding-top-tablet')) || 0,
            sMBt = Number(m.attr('data-padding-bottom-tablet')) || 0,
            cN = '',
            cV = 0,
            cVm = 0,
            cVt = 0;
            // ajaxFlag = true;

        if (sMT) {
            sMT = Number(sMT.replace('px', ''));
        }
        if (sMB) {
            sMB = Number(sMB.replace('px', ''));
        }

        switch (e) {
          case 'top-bottom':
            bP.find('> [class*="spacer"]').removeClass('hidden');
            b.addClass('hidden');
            break;
          case 'in-top':
            cN = 'margin-top';
            cV = sMT + 20;
            cVt = sMTt + 20;
            cVm = sMTm + 10;
            break;
          case 'in-bottom':
            cN = 'margin-bottom';
            cV = sMB + 20;
            cVt = sMBt + 20;
            cVm = sMBm + 10;
            break;
          case 'de-top':
            cN = 'margin-top';
            if (sMT >= 20) {
              cV = sMT - 20;
            } else if (sMT > 0 && sMT < 20) {
              cV = 0;
            } else if (sMT <=0 ) {
                cV = 0;
                // ajaxFlag = false;
            }
            if (sMTm >= 10) {
                cVm = sMTm - 10;
            } else if (sMTm > 0 && sMTm < 10){
                cVm = 0;
            } else if (sMTm <= 0) {
                cVm = 0;
                // ajaxFlag = false;
            }
            if (sMTt >= 20) {
                cVt = sMTt - 20;
            } else if (sMTt > 0 && sMTt < 20){
                cVt = 0;
            } else if (sMTt <= 0) {
                cVt = 0; 
            }
            break;
          case 'de-bottom':
            cN = 'margin-bottom';
            if (sMB >= 20) {
              cV = sMB - 20
            } else if (sMB > 0 && sMB < 20) {
              cV = 0;
            } else if (sMB <= 0){
                cV = 0;
                // ajaxFlag = false;
            }
            if (sMBm >= 10) {
              cVm = sMBm - 10
            } else if (sMBm > 0 && sMBm < 10) {
              cVm = 0;
            } else if (sMBm <= 0){
               cVm = 0; 
               // ajaxFlag = false;
            }
            if (sMBt >= 20) {
              cVt = sMBt - 20
            } else if (sMBt > 0 && sMBt < 20) {
              cVt = 0;
            } else if (sMBt <= 0){
               cVt = 0;
            }
            break;
        } 
        if (e != 'top-bottom') {
          mI.css(cN, cV + 'px');
            if (e == 'in-top' || e == 'de-top') {
            m.attr('data-padding-top', cV);
            m.attr('data-padding-top-tablet', cVt);
            m.attr('data-padding-top-mobile', cVm);
          } else if (e == 'in-bottom' || e == 'de-bottom') {
            m.attr('data-padding-bottom', cV);
            m.attr('data-padding-bottom-tablet', cVt);
            m.attr('data-padding-bottom-mobile', cVm);
          }
        
        var timer;
        clearTimeout(timer);
        timer = setTimeout(function(){
            // if (ajaxFlag) {
            // if (sMT != cV && sMB != cV) {
                $.post(ajaxurl, {
                  'action': 'ux_cb_ajax_save_module_field',
                  'security': ux_cb_security.save_module_field_nonce,
                  'value': cV,
                  'value_m':cVm,
                  'value_t':cVt,
                  'field': cN,
                  'unique': mU
                });
                
                // Save state for undo/redo
                UxCB.history.saveState();
            // }
        },500)
            
        }
        })
    }

    //function edit tool increase and decrease
    UxCB.fnModEditToolCrease = function (btn, crease) {
        btn.on('click', function () {
            var module = $(this).parent().parent().parent(),
                moduleID = module.data('module-id'),
                moduleWidth = module.attr('data-module-width'),
                moduleCol = Number(module.attr('data-module-col')),
                moduleContent = module.find('> .module-inside > .module-content'),
                moduleBorder = module.find('> .module-inside > .module-border'),
                moduleShortcode = module.find('> .module-inside > .module-shortcode'),
                moduleShortcodeHtml = moduleShortcode.html(),
                moduleCocTip = module.find('> .module-inside > .module-border > .col-number'),
                moduleParentCol = 12;

            if (module.parent().is('.module-content')) {
                var moduleParents = module.parents('.module');
                moduleParentCol = Number(moduleParents.attr('data-module-col'));
            }

            switch (crease) {
                case 'in':
                    switch (moduleWidth) {
                        case 'fullwidth':
                            break;
                        case '12/12':
                            var containerWidth = UxCB.pageCustomizePreviewContainer.outerWidth();
                            var containerMargin = UxCB.pageCustomizePreviewContainer.css('padding-left');

                            moduleWidth = 'fullwidth';
                            moduleCol = '0';
                            module.removeClass('col-12').addClass('col-0');
                            moduleCocTip.html('Fullwidth');
                            break;
                        default:
                            if (moduleCol < moduleParentCol || moduleParentCol == 0) {
                                if (moduleCol > 0 && moduleCol < 12) {
                                    module.removeClass('col-' + moduleCol);
                                    moduleCol++;
                                    moduleWidth = moduleCol + '/12';
                                    module.addClass('col-' + moduleCol);
                                    moduleCocTip.html(moduleCol + '/12');
                                }
                            }
                            break;
                    }
                    break;

                case 'de':
                    switch (moduleWidth) {
                        case 'fullwidth':
                            moduleWidth = '12/12';
                            moduleCol = '12';
                            module.removeClass('col-0').addClass('col-12').removeAttr('style');
                            moduleCocTip.html('12/12');
                            break;
                        default:
                            if (moduleCol > 1 && moduleCol <= 12) {
                                module.removeClass('col-' + moduleCol);
                                moduleCol--;
                                moduleWidth = moduleCol + '/12';
                                module.addClass('col-' + moduleCol);
                                moduleCocTip.html(moduleCol + '/12');
                            }
                            break;
                    }

                    if (moduleContent.find('> .module').length) {
                        var subModules = moduleContent.find('> .module');
                        subModules.each(function () {
                            var subModule = $(this),
                                subModuleID = subModule.data('module-id'),
                                subModuleCol = Number(subModule.attr('data-module-col')),
                                subModuleShortcode = subModule.find('> .module-inside > .module-shortcode'),
                                subModuleShortcodeHtml = subModuleShortcode.html(),
                                subModuleCocTip = subModule.find('> .module-inside > .module-border > .col-number');

                            if (subModuleCol > moduleCol) {
                                subModule.removeClass('col-' + subModuleCol).addClass('col-' + moduleCol);
                                subModule.attr({
                                    'data-module-width': moduleWidth,
                                    'data-module-col': moduleCol
                                });
                                subModuleShortcode.html(subModuleShortcodeHtml.replace(/col=\"([^\"]*)\"/, 'col="' + moduleCol + '"'));
                                subModuleCocTip.html(moduleCol + '/12');

                                setTimeout(function () {
                                    switch (subModuleID) {
                                        case 'masonry-grid':
                                            if (subModule.find('.grid-stack').length) {
                                                UxCB.fnGridStackResize(subModule.find('.grid-stack'));
                                            }
                                            break;
                                    }
                                }, 100);
                            }
                        });
                    }
                    break;
            }

            module.attr({
                'data-module-width': moduleWidth,
                'data-module-col': moduleCol
            });
            moduleShortcode.html(moduleShortcodeHtml.replace(/col=\"([^\"]*)\"/, 'col="' + moduleCol + '"'));

            UxCB.fnModuleRefreshSort();

            // Save state for undo/redo
            setTimeout(function() {
                UxCB.history.saveState();
            }, 100);

            moduleBorder.css('visibility', 'visible');
            setTimeout(function () {
                moduleBorder.css('visibility', 'hidden');
            }, 2000);

            setTimeout(function () {
                switch (moduleID) {
                    case 'masonry-grid':
                        if (module.find('.grid-stack').length) {
                            UxCB.fnGridStackResize(module.find('.grid-stack'));
                        }
                        break;

                    case 'grid':
                        if (module.find('.masonry-list')) {
                            if (module.find('.masonry-list').isotope()) {
                                module.find('.masonry-list').isotope('layout');
                            }
                            /*setTimeout(function(){
                                module.find('.grid-item-inside').css('opacity', 1);
                            }, 300);*/
                        }
                        break;
                }
            }, 150);
        }).on('mouseenter', function () {
            var module = $(this).parent().parent().parent();
            var moduleCocTip = module.find('> .module-inside > .module-border > .col-number');

            moduleCocTip.removeClass('hidden');
        });
    }

    //function edit tool move up and move down
    UxCB.fnModEditToolMove = function (btn, move) {
        btn.on('click', function () {
            var module = $(this).parent().parent().parent(),
                moduleIndex = Number(module.attr('data-index')),
                moduleMoveIndex = 0,
                container = UxCB.pageCustomizePreviewContainer.find('.bm-builder'),
                targetModule;

            switch (move) {
                case 'up':
                    moduleMoveIndex = moduleIndex - 1;
                    break;
                case 'down':
                    moduleMoveIndex = moduleIndex + 1;
                    break;
            }

            if (module.parent().is('.module-content')) {
                container = module.parent();
            }
            targetModule = container.find('> .module[data-index="' + moduleMoveIndex + '"]');

            switch (move) {
                case 'up':
                    targetModule.before(module);
                    break;
                case 'down':
                    targetModule.after(module);
                    break;
            }
            UxCB.fnModuleRefreshSort();
            
            // Save state for undo/redo
            setTimeout(function() {
                UxCB.history.saveState();
            }, 100);
        });
    }

    //fn edit tool save layouts
    UxCB.fnModEditToolSaveLayouts = function (btn) {
        btn.on('click', function () {
            var module = $(this).parent().parent().parent();
            var moduleUnique = module.data('module-unique');
            UxCB.pageCustomizeTools.find('button#ux-cb-page-options-save-layouts').trigger('click', moduleUnique);
        });
    }

    UxCB.modalShowingRequest = false;
    
    //function module edit tool edit
    UxCB.fnModEditToolEdit = function (btn) {
        btn.on('click', function (event, targetContent) {
            var module = $(this).parent().parent().parent(),
                moduleTitle = module.data('module-title'),
                moduleID = module.data('module-id'),
                moduleUnique = module.data('module-unique'),
                moduleCol = Number(module.attr('data-module-col')),
                moduleShortcode = module.find('> .module-inside > .module-shortcode'),
                moduleShortcodeHtml = moduleShortcode.html(),
                moduleShortcodeTag = module.data('module-shortcodetag'),
                postID = $('#post_ID').val(),
                postType = $('#post_type').val(),
                // modulePaddingTop = module.attr('data-padding-top'),
                // modulePaddingTopMobile = module.attr('data-padding-top-mobile'),
                // modulePaddingTopTablet = module.attr('data-padding-top-tablet'),
                // modulePaddingBottom = module.attr('data-padding-bottom'),
                // modulePaddingBottomMobile = module.attr('data-padding-bottom-mobile'),
                // modulePaddingBottomTablet = module.attr('data-padding-bottom-tablet'),
                textContent = '';

            UxCB.modalBody.find('> .ux-cb-module-loading').removeClass('hidden');

            if (moduleID == 'text') {
                textContent = module.find('.text_block_centered').html();
            }
            // var isReadyTinymce = new Promise ((resolve) => {
              UxCB.modalShowingRequest = $.post(ajaxurl, {
                  'action': 'ux_cb_ajax_load_module_fields',
                  'security': ux_cb_security.load_module_fields_nonce,
                  'moduleID': moduleID,
                  'moduleUnique': moduleUnique,
                  'postID': postID,
                  'postType': postType,
                  'textContent': textContent
              }).done(function (result) {
                  
                  //remove module-fields-container from another ajax request
                  const modalBodyCons = UxCB.modalBody.find('.ux-cb-module-fields-container')
                  if (modalBodyCons.length && moduleUnique !== modalBodyCons.data('unique')) modalBodyCons.remove();
                  
                  let content = $(result);
                  if (content) {
                      UxCB.fnModuleFieldsProcess(content, module, true, '');
                  }

                  if (content.find('.regular-textarea').length) { //turn textarea mod as rich text editor 
                    var textareas = content.find('.regular-textarea');
                    textareas.each(function(){
                        let teatarea = $(this),
                            teatareaId = teatarea[0].id,
                            previewCon = $('.ux-cb-customize-preview-container'),
                            fontsArr = [{title:'Default', inline:'span', style:{}} ],
                            textParaSpaceInput = teatarea.parents('.form-table').find('.__ux_cb_module_text_p_spacing > td > #__ux_cb_module_text_p_spacing_0'),
                            editorBodyStyle = '',
                            textParaSpace = textParaSpaceInput.length ? textParaSpaceInput.val() : false;

                          editorBodyStyle += previewCon.length ? 'body{background-color:' + getComputedStyle(previewCon[0]).backgroundColor + '}' : '';
                          editorBodyStyle += textParaSpace ? 'body{--text-para-spacing:'+textParaSpace+'px;}' : '';

                        if (window.uxFontLists && uxFontLists.length) {
                            fontsArr = uxFontLists.map( item => {
                                return { title: item.name, inline:'span', styles:{'font-family':item.fontFamily} }
                            });
                        }
                        UxCB.wpEditorInit(teatareaId, {
                          tinymce: { 
                            wpautop: false,
                            plugins : 'charmap colorpicker hr lists paste tabfocus textcolor fullscreen wordpress wpautoresize wpeditimage wpemoji wpgallery wplink wptextpattern',
                            toolbar1: 'styleselect,formatselect,forecolor,bold,italic,alignleft,aligncenter,alignright,bullist,numlist,link,undo,redo,removeformat',
                            textarea_rows : 20, 
                            style_formats: [ 
                              { title: 'Font Family', items: fontsArr },
                              { title: 'Font Size', items: UxCB.fontSizeArr },
                              { title: 'Mobile Font Size', items: UxCB.mobileFontSizeArr },
                              { title: 'Tablet Font Size', items: UxCB.tabletFontSizeArr },
                              { title: 'Line Height', items: UxCB.lineHeightArr },
                              { title: 'Letter Spacing', items: UxCB.letterSpaceArr },
                              { title: 'Text Stroke', inline : 'span', classes : 'stroke'},
                              { title: 'Fill Color Scroll', inline : 'span', classes : 'fill-color-scroll'},
                            ],
                            content_style: '',
                            setup: function(ed){
                                //ed.on('init', function(evt) {
                                    // console.log('tinymce in modal: ', $(this), textareas )
                                    const cssUrl = ','+UxCB.themeUrl+'/functions/theme/css/editor-style.css';
                                                let dynamicStyle = '';
                                                if (window.seaEditorStyle) dynamicStyle += seaEditorStyle;
                                if (editorBodyStyle) dynamicStyle += editorBodyStyle;
                                                ed.settings.content_css += cssUrl;
                                                ed.settings.content_style += dynamicStyle;
                                                if (ed.settings.toolbar1.indexOf('cb_image') === -1) ed.settings.toolbar1 += ',cb_image';
                                ed.addButton('cb_image', {
                                                    title: 'Insert Image',
                                                    icon: 'image',
                                                    onclick: function () {
                                                        var frame = wp.media({
                                                            multiple: false,
                                                            library: {
                                                                type: ['image/jpeg', 'image/gif', 'image/png','image/webp', 'image/bmp', 'image/tiff', 'image/x-icon', 'image/svg+xml']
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
                                                if (wp && wp.media && wp.media.events) {
                                                    wp.media.events.on( 'editor:image-edit', function (data) {
                                                        data.metadata.img_m_size = data.editor.dom.getAttrib( data.image, 'data-img_m_size' ); 
                                                        data.metadata.img_t_size = data.editor.dom.getAttrib( data.image, 'data-img_t_size' ); 
                                                    } );
                                                    wp.media.events.on( 'editor:image-update', function (data) { 
                                                        data.editor.dom.setAttrib( data.image, 'data-img_m_size', data.metadata.img_m_size );
                                                        data.editor.dom.setAttrib( data.image, 'data-img_t_size', data.metadata.img_t_size );
                                                    } );
                                                }
                                const linkOptions = $('#link-options');
                                if (linkOptions.length) { //enable copy option
                                  const linkTarget = linkOptions.find('.link-target');
                                  if (linkTarget.length && !linkOptions.find('#wp-link-can-copy').length) linkTarget.append('<label><span></span><input type="checkbox" id="wp-link-can-copy"> Enable Copy Link</label>' );
                                  wpLink.getAttrs = function() {
                                    wpLink.correctURL();        
                                    return {
                                        class:  $( '#wp-link-can-copy' ).prop( 'checked' ) ? 'sea-enable-copy' : '',
                                        href:   $.trim( $( '#wp-link-url' ).val() ),
                                        target: $( '#wp-link-target' ).prop( 'checked' ) ? '_blank' : ''
                                    };
                                  }
                                }
                                //})
                              }
                          },
                          quicktags: {buttons: 'strong,em,link,block,del,ins,img,ul,ol,li,code,more,close'},
                          mediaButtons: false, 
                        });  
                        textParaSpaceInput.on('blur', function(){
                          if (textParaSpaceInput.val() && tinymce && tinymce.activeEditor && tinymce.activeEditor.settings && tinymce.activeEditor.settings.content_style) {
                            tinymce.activeEditor.dom.addStyle('p{--text-para-spacing:'+textParaSpaceInput.val()+'px;}');
                          }
                        })
                    });
                  }
              });

            UxCB.modal.addClass('ux-fade');
            UxCB.modal.attr('data-modulename', moduleID);
            UxCB.modalTitle.html(moduleTitle + ' <span>&ndash; ' + moduleUnique + '</span>');
            UxCB.modal.attr('data-module-unique', moduleUnique);
        });
    }

    //function module edit tool trash
    UxCB.fnModEditToolTrash = function (btn) {
        btn.on('click', function () {
            var module = $(this).parent().parent().parent();
            var confirm = UxCB.fnModuleConfirm('Delete Module?');

            if (confirm == true) {
                if (module.attr('data-module-id') === 'text') {
                    UxCB.wpEditorRemove(UxCB.modal.find('.text_block_centered').attr('id'));
                }
              module.remove();
              UxCB.fnModuleRefreshSort();
              
              // Save state for undo/redo
              setTimeout(function() {
                  UxCB.history.saveState();
              }, 100);
            }
        });
    }

    UxCB.nanoid = (size = 21) => {
      let id = '' 
      let i = size
      while (i--) { 
        id += UxCB.urlAlphabet[(Math.random() * 64) | 0]
      }
      return id
    }

    //function module edit tool clone
    UxCB.fnModEditToolClone = function (btn) {
        btn.on('click', function (event, container, targetModule) {
            var module = $(this).parent().parent().parent(),
                moduleID = module.data('module-id'),
                moduleUnique = module.data('module-unique'), 
                postID = wp.data.select('core/editor').getCurrentPostId(),
                date = new Date(),
                moduleTargetUnique = date.getTime(),
                moduleTargetUnique = moduleTargetUnique + UxCB.nanoid(5);
            
            if (moduleID === 'group') {
                UxCB.pageCustomizeTools.find('button#ux-cb-page-options-save').trigger('click');
            }
            module.css({'opacity': '.3', 'pointer-events':'none'})
            setTimeout(function(){
                var moduleShortcode = module.find('> .module-inside > .module-shortcode'),
                    moduleShortcodeHtml = moduleShortcode.html();
                moduleShortcodeHtml = moduleShortcodeHtml.replace(/unique=\"([^\"]*)\"/, 'unique="' + moduleTargetUnique + '"');

                $.post(ajaxurl, {
                    'action': 'ux_cb_module_clone_ajax',
                    'security': ux_cb_security.module_clone_nonce,
                    'postID': postID,
                    'moduleUnique': moduleUnique,
                    'moduleShortcode': moduleShortcodeHtml,
                    'moduleTargetUnique': moduleTargetUnique
                }).done(function (result) {
                    var content = $(result),
                        newModuleUnique = content.data('module-unique');

                    if (result != 'error' && result != 'target_postid_error' && result != 'postid_error') {
                        module.after(content);
                        UxCB.fnModuleRefreshSort();
                        UxCB.fnModuleHover(content);
                        UxCB.fnModEditToolsEvent(content); 
                        UxCB.existingModules.push(Number(newModuleUnique));


                        if (container) {
                            if (container.find('.ux-cb-group-processing').length) {
                                var targetModuleUnique = targetModule.data('module-unique'),
                                    containerProcessing = container.find('.ux-cb-group-processing'),
                                    subModuleCount = Number(containerProcessing.attr('data-count')),
                                    containerShortcode = container.find('> .module-inside > .module-shortcode');

                                var containerShortcodeHtml = containerShortcode.html();
                                containerShortcodeHtml = containerShortcodeHtml.replace(targetModuleUnique, 'unique="' + newModuleUnique + '"');

                                containerShortcode.html(containerShortcodeHtml);

                                subModuleCount--;
                                if (subModuleCount <= 0) {
                                    containerProcessing.remove();
                                } else {
                                    containerProcessing.attr('data-count', subModuleCount);
                                }
                            }
                            targetModule.remove();
                            UxCB.fnModuleRefreshSort(container.find('> .module-inside > .module-content'));
                        } else {
                          setTimeout(function(){ 
                            UxCB.pageCustomizePreviewContainer.animate({scrollTop: content.offset().top + $('.ux-cb-customize-preview-container').scrollTop()}, 300);
                          },50)
                        }

                        switch (moduleID) {
                            case 'masonry-grid':
                                if (content.find('.grid-stack').length) {
                                    UxCB.fnGridStackResize(content.find('.grid-stack'));
                                }
                                break;

                            case 'grid':
                                var moduleContent = content.find('> .module-inside > .module-content');
                                UxCB.fnModuleFieldCustomGridLoaded(moduleContent);
                                var modulesIsotope = module.find('.container-masonry'),
                                    modulesIsotopeList = modulesIsotope.find('.masonry-list'),
                                    layoutMode = 'fitRows';

                                if (modulesIsotopeList.hasClass('masonry-auto') || modulesIsotopeList.hasClass('metro-list')) layoutMode = 'packery';
                                if (masonryList.hasClass('masonry-auto')) UxCB.fnIsotopeMetro(modulesIsotope, modulesIsotope.find('.grid-item'));
                                var isotope = modulesIsotopeList.isotope({
                                    itemSelector: '.grid-item',
                                    layoutMode: layoutMode,
                                    stagger: 40,
                                    hiddenStyle: {
                                        opacity: 0
                                    },
                                    visibleStyle: {
                                        opacity: 1
                                    }
                                });

                                break;

                            case 'single-image':
                              var embed = content.find('.single-image-embed');
                              if (embed.length) UxCB.fnModuleSingleImageEmbed(embed);
                              break;

                            case 'text':
                                UxCB.quickTinymcePreviewMode(content, content.find('.text_block_centered'));
                                break;
                            case 'group':
                                if (content.find('.module').length) {
                                    content.find('.module').each(function (index, element) {
                                        var subModule = $(this);
                                        var buttonClone = subModule.find('> .module-inside > .module-edit-tools > .clone');

                                        UxCB.fnModuleHover(subModule);
                                        UxCB.fnModEditToolsEvent(subModule);
                                        setTimeout(function(){
                                          buttonClone.trigger('click', [content, subModule]);
                                        },index * 10)
                                    });
                                    content.find('> .module-inside > .module-content').prepend('<div class="ux-cb-group-processing" data-count="' + content.find('.module').length + '"></div>');
                                }
                                break;
                        }
                        //callbak after clone
                        UxCB.fnDoubleClick(content, 'clone');
                        UxCB.fnIsModToolsOverlap(content);
                        
                        // Save state for undo/redo (only for non-group clone)
                        if (!container) {
                            setTimeout(function() {
                                UxCB.history.saveState();
                            }, 100);
                        }
                    } else {
                      console.log(result)
                      if (container) {
                        if (container.find('.ux-cb-group-processing').length) {
                          container.find('.ux-cb-group-processing').addClass('clone-error');
                        }
                      }
                    }
                    
                }).fail(function(error){
                  console.log(error)
                }).always(function(){
                  module.css({'opacity': '', 'pointer-events':''})
                });
            },20);
        });
    }

    //function module edit tool add module
    UxCB.fnModEditToolAddMod = function (btn) {
        // Unbind any existing click handlers to prevent duplicate bindings
        btn.off('click');
        
        btn.on('click', function () {
            var module = $(this).parent().parent().parent();
            var moduleID = module.data('module-id');

            UxCB.addModulePrototype = module;
            UxCB.pageCustomizeModuleSelector.css('z-index', 999).addClass('fadein cross-click');

            if (moduleID == 'group' || module.parent().is('.module-content')) {
                if (moduleID == 'group') {
                    UxCB.pageCustomizeModuleSelector.find('button').hide();
                    UxCB.pageCustomizeModuleSelector.find('button[data-parent="' + moduleID + '"]').css('display', 'inline-block');
                } else {
                    UxCB.pageCustomizeModuleSelector.find('button').removeAttr('style');
                    UxCB.pageCustomizeModuleSelector.find('button.ux-cb-module-group-selector').hide();
                }
            } else {
                UxCB.pageCustomizeModuleSelector.find('button').css('display', 'inline-block');
                UxCB.pageCustomizeModuleSelector.find('button.ux-cb-module-group-selector, button[data-parent]').removeAttr('style');
            }
            setTimeout(function () {
                UxCB.pageCustomizeModuleSelector.addClass('on');
            }, 500);
            setTimeout(function () {
                UxCB.pageCustomizeModuleSelector.find('h1').addClass('fadein');
            }, 1000);
        });
    }

    //function tools bar show-more 
    UxCB.fnModEditToolShowMore = function(b) {
      b.on('click', function(){
        var bP = b.parent();
        if (bP.hasClass('show-tools-default')) bP.removeClass('show-tools-default');
      })
    }

    //function update google fonts
    UxCB.fnUpdateGoogleFonts = function (btn) {
        btn.on('click', function () {
            var btnText = btn.text();
            var API_KEY = btn.data('googlekey');

            if (API_KEY) {
                btn.text('Getting the latest google fonts ...');
                $.get('https://www.googleapis.com/webfonts/v1/webfonts?key=' + API_KEY, function (data) {
                    btn.text('Update the latest google fonts ...');
                    $.post(ajaxurl, {
                        'action': 'ux_cb_update_google_fonts',
                        'security': ux_cb_security.update_google_fonts_nonce,
                        'data': data
                    }).done(function (result) {
                        result = UxCB.fnClearTrim(result);
                        if (result == 'ok') {
                            btn.text('Update completed, refreshing font list');
                            $.post(ajaxurl, {
                                'action': 'ux_cb_update_google_fonts_refresh',
                                'security': ux_cb_security.update_google_fonts_refresh_nonce
                            }).done(function (result) {
                                var googleFontSelect = $('select[name="__ux_cb_module_fonts_resource_google-font_family"]');
                                googleFontSelect.html(result);
                            });
                        }
                    });
                }, 'text');
            } else {
                btn.text('The Google API key is not set ...').attr('disable', 'disable');
            }
        });
    }

    //function image svg process
    UxCB.fnModuleSvgProcess = function (svg, moduleID, svgColor, svgColorMouseover, svgAlign) {
        switch (moduleID) {
            case 'single-image':
                var svgParent = svg.parent();
                svgColor = svgColor || $('input[name="__ux_cb_module_single_image_svg_color"]').val();
                svgColorMouseover = svgColorMouseover || $('input[name="__ux_cb_module_single_image_svg_color_mouseover"]').val();
                svgAlign = svgAlign || $('select[name="__ux_cb_module_single_image_svg_align"]').val();

                switch (svgAlign) {
                    case 'left':
                        svgParent.addClass('align-left').removeClass('align-right');
                        break;
                    case 'center':
                        svgParent.removeClass('align-left align-right');
                        break;
                    case 'right':
                        svgParent.addClass('align-right').removeClass('align-left');
                        break;
                }

                svg.find('path').css('fill', svgColor);
                svg.on('mouseenter', function () {
                    svg.find('path').css('fill', svgColorMouseover);
                }).on('mouseleave', function () {
                    svg.find('path').css('fill', svgColor);
                });
                break;
        }

        return svg;
    }

    //function module ajax fields process, module editing modal
    UxCB.fnModuleFieldsProcess = function (content, module, isModule, container) {
        var moduleTitle = module.data('module-title'),
            moduleID = module.data('module-id'),
            moduleUnique = module.data('module-unique'),
            moduleCol = Number(module.attr('data-module-col')),
            moduleShortcode = module.find('> .module-inside > .module-shortcode'),
            moduleShortcodeHtml = moduleShortcode.html(),
            moduleShortcodeTag = module.data('module-shortcodetag'),
            modulePaddingTop = module.attr('data-padding-top'),
            modulePaddingTopMobile = module.attr('data-padding-top-mobile'),
            modulePaddingTopTablet = module.attr('data-padding-top-tablet'),
            modulePaddingBottom = module.attr('data-padding-bottom'),
            modulePaddingBottomMobile = module.attr('data-padding-bottom-mobile'),
            modulePaddingBottomTablet = module.attr('data-padding-bottom-tablet'),
            postID = $('#post_ID').val();

        //select, switch
        UxCB.selectControl = content.find('select.ux-cb-module-field-select, button.ux-cb-module-field-switch, ul.ux-cb-module-field-image-select');
        if (UxCB.selectControl.length) {
            UxCB.selectControl.each(function () {
                var selector = $(this),
                    tagName = selector[0].tagName,
                    selectCtrl = new UxCB.classSelectControl(selector, tagName);
            });
        }

        //Click Tabs on Module editing Modal
        UxCB.regionTab = content.find('.ux-cb-module-field-region-tab');
        if (UxCB.regionTab.length) {
            UxCB.regionTab.on('click', function () {
                var thisID = $(this).data('id'),
                    thisInput = $(this).parent().find('> input'),
                    thisHidden = Number($(this).data('hidden'));

                UxCB.regionTab.removeClass('active');
                $(this).addClass('active');

                content.find('.ux-cb-module-field-region-content').each(function () {
                    if ($(this).attr('id') != '') {
                        $(this).hide();
                    }
                })
                content.find('.ux-cb-module-field-region-content#' + thisID).fadeIn();

                if (!thisHidden) {
                    content.find('.ux-cb-module-field-region-content[data-hidden="1"]').removeClass('on');
                    content.find('.ux-cb-module-field-region-tab[data-hidden="1"]').addClass('hidden');
                    if (UxCB.modalSave.is(':hidden')) {
                        UxCB.modalSave.show();
                    }
                } else {
                    content.find('.ux-cb-module-field-region-content#' + thisID).addClass('on');
                }

                if (!$(this).is('[data-id="item-settings"]')) {
                    if (UxCB.pluginPage.length) {
                        if (content.find('button.item-save-button.itemsAdd').length) {
                            content.find('button.item-save-button.itemsAdd').removeClass('itemsAdd');
                            UxCB.itemsAddClone.remove();
                            UxCB.itemsAddClone = '';
                        }
                    } else {
                        content.find('#item-settings').find('.ux-cb-module-field-switch').removeClass('on').addClass('off');
                        let uploadImage = content.find('#item-settings').find('.ux-cb-module-field-upload .image');
                        content.find('.__ux_cb_module_button_items_show_image_upload').hide();
                        uploadImage.find('img').remove();
                        uploadImage.find('svg').remove();
                        uploadImage.find('.placeholder').show();
                        uploadImage.find('button.remove').hide();
                        if(UxCB.miniTextareaId) { 
                            UxCB.wpEditorRemove(UxCB.miniTextareaId);
                            UxCB.miniTextareaId = '';
                        }
                    }
                }
            });
        }

        //row section
        UxCB.sectionRow = content.find('table[data-section-ctrl]');
        if (UxCB.sectionRow.length) {
            UxCB.sectionRow.each(function () {
                var thisRow = $(this);
                var thisCtrl = $(this).data('section-ctrl');

                if (thisCtrl) {
                    thisCtrl = thisCtrl.split(',');
                    thisRow.attr('data-name', thisCtrl[0]);

                    if (thisCtrl[1].indexOf("!")) {
                        thisCtrl = thisCtrl[1].split('|');
                        $.each(thisCtrl, function (index, val) {
                            thisRow.addClass('control-' + val);
                        });
                    }
                }
            });
        }

        //row group
        UxCB.groupRow = content.find('tbody[data-group-ctrl]');
        if (UxCB.groupRow.length) {
            UxCB.groupRow.each(function () {
                var thisRow = $(this);
                var thisCtrl = $(this).data('group-ctrl');

                if (thisCtrl) {
                    thisCtrl = thisCtrl.split(',');
                    thisRow.attr('data-name', thisCtrl[0]);

                    if (thisCtrl[1].indexOf("!")) {
                        thisCtrl = thisCtrl[1].split('|');
                        $.each(thisCtrl, function (index, val) {
                            thisRow.addClass('control-' + val);
                        });
                    }
                }
            });
        }

        //row item
        UxCB.itemRow = content.find('.ux-cb-module-field-item-row');
        if (UxCB.itemRow.length) {
            UxCB.itemRow.each(function () {
                var thisRow = $(this);
                var thisCtrl = $(this).data('ctrl');

                if (thisCtrl) {
                    thisCtrl = thisCtrl.split(',');
                    thisRow.attr('data-name', thisCtrl[0]);

                    if (thisCtrl[1].indexOf("!")) {
                        thisCtrl = thisCtrl[1].split('|');
                        $.each(thisCtrl, function (index, val) {
                            thisRow.addClass('control-' + val);
                        });
                    } else {
                        thisCtrl[1] = thisCtrl[1].replace('!', '');

                        var selectCtrl = content.find('#' + thisCtrl[0]);
                        var selectTagName = selectCtrl[0].tagName;

                        if (selectCtrl.val() != thisCtrl[1]) {
                            thisRow.show();
                        } else {
                            thisRow.hide();
                        }

                        switch (selectTagName) {
                            case 'SELECT':
                                selectCtrl.find('option').each(function () {
                                    if ($(this).val() != thisCtrl[1]) {
                                        thisRow.addClass('control-' + $(this).val());
                                    }
                                });
                                break;
                        }
                    }
                }
                if (thisRow.data('row-type') === 'multipleInput' || thisRow.data('row-type') === 'numberGroup') UxCB.fnMultiInputsLock(thisRow);
            });
        }

        //Fonts Definition
        if (moduleID == 'ux-cb-fonts-definition') {
            var itemSettings = content.find('#item-settings'),
                fontsReviewWrap = '<div class="ux-cb-module-field-upload-review">';

            fontsReviewWrap += '<h4>Preview</h4>';
            fontsReviewWrap += '<div class="ux-cb-module-field-upload-review-content">';
            fontsReviewWrap += '<p>Font Preview: Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum sagittis orci ac odio dictum tincidunt. Donec ut metus leo.</p>';
            fontsReviewWrap += '<p class="ux-font-preview-p2">Lorem ipsum dolor sit amet, consectetur adipiscing elit.  </p>';
            fontsReviewWrap += '<h2>Lorem ipsum dolor sit amet, consectetur adipiscing elit.  </h2>';
            fontsReviewWrap += '</div>';
            fontsReviewWrap += '</div>';

            itemSettings.css('position', 'relative').append($(fontsReviewWrap));
        }

        if (content.find('button.update-google-fonts').length) {
            content.find('button.update-google-fonts').each(function () {
                UxCB.fnUpdateGoogleFonts($(this));
            });
        }

        if (content.find('.ux-cb-module-field-theme-color').length) {
            content.find('.ux-cb-module-field-theme-color').find('button').each(function () {
                var btn = $(this);
                UxCB.fnModuleFieldBgColor(btn);
            });
        }

        if (content.find('.ux-cb-module-field-upload').length) {
            UxCB.fnModuleFieldUpload(content.find('.ux-cb-module-field-upload'), moduleID);
        }

        let fieldItems = content.find('.ux-cb-module-field-items');
        if (fieldItems.length) {
            fieldItems.sortable({
                placeholder: 'ui-sortable-placeholder',
                forcePlaceholderSize: true
            });
            fieldItems.disableSelection();
            fieldItems.each(function () {
                var itemsContainer = $(this),
                    itemsName = itemsContainer.attr('data-set-name'),
                    itemsType = itemsContainer.attr('data-type'),
                    itemsAdd = itemsContainer.prev('.add'),
                    itemsItem = itemsContainer.find('> li'),
                    tabSectionSettingsContent = content.find('.ux-cb-module-field-region-content[id="item-settings"]'),
                    itemFields = tabSectionSettingsContent.find('[name]').serializeArray();

                tabSectionSettingsContent.find('[name]').each(function () {
                    if ($(this).parent().is('.ux-cb-module-field-upload')) {
                        var uploadUrlField = [];

                        uploadUrlField.name = $(this).attr('name') + '-url';
                        uploadUrlField.value = '';

                        itemFields.push(uploadUrlField);
                    }
                });

                itemsItem.each(function () {
                    var itemThis = $(this),
                        itemCloneButton = itemThis.find('.clone'),
                        itemEdit = itemThis.find('.edit'),
                        itemRemove = itemThis.find('.remove'),
                        itemUndo = itemThis.find('.undo');

                    $.each(itemFields, function (index, field) {
                        if (!itemThis.find('input[name="' + field['name'] + '"]').length) {
                            var value = field['value'];
                            if ((moduleID == 'button' && field['name'] == '__ux_cb_module_button_item_text') 
                                || (moduleID == 'contact-form' && field['name'] == '__ux_cb_module_contact_form_item_text') 
                                || (moduleID == 'ux-cb-fonts-definition' && field['name'] == '__ux_cb_module_fonts_style_name') 
                                || (moduleID == 'social-media' && field['name'] == '__ux_cb_module_social_media_item_name')
                                || (moduleID == 'accordion' && field['name'] == '__ux_cb_module_accordion_item_tit')
                            ) {
                                value = itemThis.find('h6').text();
                            }

                            if (moduleID !== 'ux-cb-fonts-definition') {
                               if (field['name'] === '__ux_cb_module_accordion_item_con'){
                                if (!itemThis.find('textarea[name="' + field['name'] + '"]').length) {
                                    itemThis.append('<textarea class="hidden" name="' + field['name'] + '"> ' + field['value'] + '</textarea>');
                                }
                                } else {
                                    itemThis.append('<input type="hidden" name="' + field['name'] + '" value="' + value + '">');
                                }
                            }
                        }
                    });

                    if (!itemThis.hasClass('hidden')) {
                        UxCB.fnModuleFieldItemClone(itemCloneButton);
                        UxCB.fnModuleFieldItemEdit(itemEdit, itemsType);
                        UxCB.fnModuleFieldItemRemove(itemRemove, itemsContainer);
                        UxCB.fnModuleFieldItemUndo(itemUndo, itemsContainer);
                    }
                });

                itemsAdd.on('click', function () {
                    var itemClone;

                    if (itemsContainer.find('> li').length == 0) {
                        itemsContainer.append(UxCB.itemsFontsClone.clone());
                    }

                    if (itemsContainer.find('> li:last').is('.hidden')) {
                        itemClone = itemsContainer.find('> li:last');
                        itemClone.removeClass('hidden');
                    } else {
                        itemClone = itemsContainer.find('> li:last').clone();
                    }

                    var itemCloneButton = itemClone.find('.clone'),
                        itemEdit = itemClone.find('.edit'),
                        itemRemove = itemClone.find('.remove'),
                        itemUndo = itemClone.find('.undo');

                    UxCB.fnModuleFieldItemClone(itemCloneButton);
                    UxCB.fnModuleFieldItemEdit(itemEdit);
                    UxCB.fnModuleFieldItemRemove(itemRemove, itemsContainer);
                    UxCB.fnModuleFieldItemUndo(itemUndo, itemsContainer);

                    itemClone.find('input[name]').val('');
                    itemsContainer.append(itemClone);

                    if (UxCB.pluginPage.length) {
                        UxCB.itemsAddClone = itemClone;
                        itemEdit.trigger('click', 'itemsAdd');
                    }
                    if ($(this).siblings('ul[data-set-name="_ux_cb_module_group_bgslider_items"]').length) {
                        itemClone.find('h6').text('Slide ' + itemsContainer.find('> li').length)
                    }

                });

                UxCB.itemsFontsClone = itemsContainer.find('> li:last').clone();
            });

            if (content.find('button.item-save-button').length) {
                content.find('button.item-save-button').each(function () {
                    UxCB.fnModuleFieldItemSaveButton($(this));
                });
            }
        }

        if (content.find('.ux-cb-color-picker').length) {
            content.find('.ux-cb-color-picker').wpColorPicker({
                change: function (event, ui) {

                    if (event.target.name == '__ux_cb_module_single_image_svg_color' || event.target.name == '__ux_cb_module_single_image_svg_color_mouseover') {
                        var svg = $('.__ux_cb_module_single_image_svg svg');

                        if (event.target.name == '__ux_cb_module_single_image_svg_color') {
                            UxCB.fnModuleSvgProcess(svg, moduleID, ui.color.toString());
                        } else {
                            UxCB.fnModuleSvgProcess(svg, moduleID, false, ui.color.toString());
                        }
                    }
                }
            });
        }

        //masonry grid item spacing - source media - drag&drop editor
        var marsonryGridInputs = content.find('input[name*="__ux_cb_module_masonry_grid_item_spacing_"]');
        var galleryLists = content.find('.ux-cb-module-field-gallery-lists');
        if (marsonryGridInputs.length) {
          marsonryGridInputs.each(function(){
            var itemSpacing = $(this);
            itemSpacing.on('blur', function (e) {
              var itemVal = Number($(this).val());
              var itemSpacingHalf = 0;
              if (itemVal && itemVal > 0) {
                if (galleryLists.length) {
                  if (itemVal > 0) {
                    itemSpacingHalf = itemVal / 2;
                  }
                  if (e.target.id === '__ux_cb_module_masonry_grid_item_spacing_h_0') {
                    galleryLists.find('.grid-stack').css({
                      '--itemSpaceHalf-h': itemSpacingHalf + 'px'
                    }); 
                  }
                  if (e.target.id === '__ux_cb_module_masonry_grid_item_spacing_v_0') {
                    galleryLists.find('.grid-stack').css({
                      '--itemSpaceHalf-v': itemSpacingHalf + 'px'
                    }); 
                  }
                }
              }
            })
          })
        }

        //masonry grid item title top spacing
        if (content.find('.__ux_cb_module_masonry_grid_style_image_text_caption_text_top_spacing').length) {
            var itemSpacing = content.find('#__ux_cb_module_masonry_grid_style_image_text_caption_text_top_spacing_0');

            itemSpacing.on('blur', function () {
                var itemVal = Number($(this).val());
                if (itemVal && itemVal > 0) {
                    var galleryLists = content.find('.ux-cb-module-field-gallery-lists');
                    if (galleryLists.length) {
                        galleryLists.find('.grid-stack').find('.grid-item-con-text-show').css({
                            'padding-top': itemVal + 'px'
                        });

                       /* var grid = galleryLists.find('.grid-stack').data('gridstack');
                        grid.verticalMargin(itemVal);does not work*/ 
                    }
                }
            });
        }

        //masonry grid item title align selector
        if (content.find('.__ux_cb_module_masonry_grid_style_image_text_text_align').length) {
            var itemTextAlign = content.find('.__ux_cb_module_masonry_grid_style_image_text_text_align');
            itemTextAlign.on('change', function (e) {  
                var itemVal = e.target.value
                var textAlign = 'left'
                if (itemVal) {
                    var galleryLists = content.find('.ux-cb-module-field-gallery-lists');
                    if (galleryLists.length) {
                        if (itemVal == 'grid-text-center') {
                            textAlign = 'center'
                        } else if (itemVal == 'grid-text-right') {
                            textAlign = 'right'
                        }
                        galleryLists.find('.grid-item-con-text-show').css({
                            'text-align': textAlign
                        });
                    }
                }
            });
        }

        //masonry grid Item style change
        if (content.find('.__ux_cb_module_masonry_grid_item_style').length) {
            var itemStyle = content.find('.__ux_cb_module_masonry_grid_item_style');

            itemStyle.on('change', function (e) {
                var itemStyleVal = e.target.value;
                if (itemStyleVal) {
                    var galleryLists = content.find('.ux-cb-module-field-gallery-lists');
                    if (galleryLists.length) {
                        var galleryListGridstack = galleryLists.find('.grid-stack');
                        if (itemStyleVal === 'image') {  
                          galleryListGridstack.addClass('image').removeClass('image-text');
                        } else { 
                          galleryListGridstack.addClass('image-text').removeClass('image'); 
                        }
                    }
                }
            });
        }

        //portfolio gallery select images
        if (content.find('.ux-cb-module-field-gallery-button').length) {
            var galleryButton = content.find('.ux-cb-module-field-gallery-button'),
                galleryLists = content.find('.ux-cb-module-field-gallery-lists'),
                masonryGridSourceSelector = content.find('#__ux_cb_module_masonry_grid_source')

            if (moduleID != 'masonry-grid') {
                galleryLists.sortable();

                galleryLists.find('.gallery-button-remove').on('click', function () {
                    var thisGalleryItem = $(this).parent();
                    thisGalleryItem.remove();
                });
            } else {
                if (masonryGridSourceSelector.length) {
                    if( masonryGridSourceSelector.children("option:selected").val() == 'attachment' ) {
                        UxCB.fnModuleMasonryGridImages(galleryLists, moduleUnique, '', galleryButton, '');
                    }
                    masonryGridSourceSelector.on('change',function(e){
                         if (e.target.value == 'attachment') {
                            UxCB.fnModuleMasonryGridImages(galleryLists, moduleUnique, '', galleryButton, '');
                         }
                    })
                }
            }

            galleryButton.on('click', function () {
                var galleryName = galleryButton.data('gallery-name'),
                    galleryThumbnailID, galleryThumbnail, galleryThumbnailTit,
                    galleryItem = '',
                    galleryImages = [];

                var frame = wp.media({
                    title: 'Select Images',
                    multiple: true,
                    library: {
                        type: ['image/jpeg', 'image/gif', 'image/png', 'image/webp', 'image/bmp', 'image/tiff', 'image/x-icon']
                    },
                    button: {
                        text: 'Insert'
                    }
                });

                frame.on('select', function () {

                    var attachments = frame.state().get('selection').toJSON();

                    for (var i = 0; i < attachments.length; i++) {
                        galleryThumbnailID = attachments[i]['id'];
                        galleryThumbnailTit = attachments[i]['title'];
                        if (attachments[i].sizes.medium) {
                            galleryThumbnail = attachments[i].sizes.medium.url;
                        } else {
                            galleryThumbnail = attachments[i].sizes.full.url;
                        }

                        if (moduleID != 'masonry-grid') {
                            galleryItem += '<div class="gallery-item">';
                            galleryItem += '<button type="button" class="gallery-button-remove"><span class="dashicons dashicons-no-alt"></span></button>';
                            galleryItem += '<a href="#" class="thumbnail"><img src="' + galleryThumbnail + '"/></a><input type="hidden" name="' + galleryName + '" value="' + galleryThumbnailID + '" /></div>';
                        } else {
                            //Add Images to a Existed Gridstack
                            galleryItem += '<div class="grid-stack-item new-item" data-postid="' + galleryThumbnailID + '" data-title="' + galleryThumbnailTit + '">';
                            galleryItem += '<div class="grid-stack-item-content" style="background-image:url(' + galleryThumbnail + ');"></div>';
                            galleryItem += '</div>';

                            galleryImages.push(galleryThumbnailID);
                        }
                    }

                    if (moduleID == 'masonry-grid') {
                        UxCB.fnModuleMasonryGridImages(galleryLists, moduleUnique, galleryImages, galleryButton, galleryItem);
                    } else {
                        galleryItem = $(galleryItem);
                        galleryLists.append(galleryItem);

                        galleryItem.find('.gallery-button-remove').on('click', function () {
                            var thisGalleryItem = $(this).parent();
                            thisGalleryItem.remove();
                        });
                    }
                });
                frame.open();
            });
        }

        //Portfolio Layout button
        if (content.find('.ux-cb-module-field-custom-grid-layouts').length) {
            var layoutSource = content.find('.ux-cb-module-field-custom-grid-layouts').data('source'),
                layoutCatname = content.find('.ux-cb-module-field-custom-grid-layouts').data('catname'),
                layoutID = content.find('.ux-cb-module-field-custom-grid-layouts').attr('id'),
                layoutCurrentSource = content.find('[name="' + layoutSource + '"]'),
                layoutCurrentCategory = 0,
                layoutCurrentCatname = layoutCatname + '_' + layoutCurrentSource.val(); 
            content.find('select[name^="' + layoutCatname + '"]').each(function (index) {
                //ux-portfolio,post,woo category selector 
                $(this).on('change', function () {
                    layoutCurrentCategory = $(this).val();
                    if (layoutCurrentCategory == 0) {
                        content.find('.' + layoutID).hide();
                    } else {
                        content.find('.' + layoutID).show();
                    }
                });
            });

            layoutCurrentSource.on('change', function () {
                var changeCatname = layoutCatname + '_' + $(this).val();
                layoutCurrentCategory = content.find('select[name="' + changeCatname + '"]').val();
                if (layoutCurrentCategory == 0 || layoutCurrentSource.val() == 'attachment') {
                    content.find('.' + layoutID).hide();
                } else {
                    content.find('.' + layoutID).show();
                }
            });

            layoutCurrentCategory = content.find('select[name="' + layoutCurrentCatname + '"]').val();
            if (Number(layoutCurrentCategory) == 0) {
                content.find('.' + layoutID).hide();
            } else {
                content.find('.' + layoutID).show();
            }

            if (layoutCurrentSource.val() == 'attachment') {
                content.find('.' + layoutID).hide();
            } else {
                content.find('.' + layoutID).show();
            }

            UxCB.fnModuleFieldCustomGridLayouts(content.find('.ux-cb-module-field-custom-grid-layouts'));

            if (content.find('button.custom-grid-layout-save-button').length) {
                content.find('button.custom-grid-layout-save-button').each(function () {
                    UxCB.fnModuleFieldCustomGridLayoutSaveButton($(this));
                });
            }
        }

        //fix Parallax/borber radius Selector not hide by default
        content.find('input[name="__ux_cb_module_parallax"],input[name="__ux_cb_module_border_radius"]').each(function(){
            const enableInput = $(this), trs = enableInput.parents('tr').siblings('.control-on');
            if (enableInput.length && enableInput.val() === 'off') trs.addClass('hidden'); 
        })

        //Scroll Animation Base
        let scrollAnimEffectSelector = content.find('select[name="__ux_cb_module_scroll_animation_base"]');
        if (scrollAnimEffectSelector) {
            var currentSelectClass = scrollAnimEffectSelector.attr('class');
            scrollAnimEffectSelector.on('change', function () {
                var currentSelect = $(this);
                var animationContainer = currentSelect.parents('.ux-modal-dialog');
                var animationEnd = 'fadeined';

                animationContainer.attr('class', 'ux-modal-dialog');
                animationContainer.addClass(currentSelect.val());

                animationContainer.css({
                    'opacity': 1
                });
            });
        }

        //adobe typekit
        if (content.find('.ux-cb-module-fonts-adobe-typekit').length) {
            UxCB.fnAdobeTypekitSubmit(content)
        }

        //image select
        if (content.find('.ux-cb-module-field-image-select > li').length) {
            var imageSelectItem = content.find('.ux-cb-module-field-image-select > li');

            imageSelectItem.each(function () {
                const item = $(this)
                item.on('click', function () {
                    item.siblings('li').removeClass('selected');
                    item.addClass('selected');
                });
            });
        }

        //slider mod slide duplicate and remove
        if (content.find('table.ux-cb-module-slider-slide-group .ux-cb-module-slider-slide-group-tools > button').length) {
            content.find('table.ux-cb-module-slider-slide-group .ux-cb-module-slider-slide-group-tools > button').each(function (index, element) {
                if ($(this).hasClass('slide-duplicate')) {
                    UxCB.fnModuleSliderSlideDuplicate($(this));
                } else if ($(this).hasClass('slide-remove')) {
                    UxCB.fnModuleSliderSlideRemove($(this));
                }
            });
        }

        //slider mod slide group
        if (content.find('table.ux-cb-module-slider-slide-group[data-section-mod!="template"]').length) {
            UxCB.fnModuleSliderSlideRefresh(content, moduleID);
        }

        //slider mod add slide button
        var sliderAddItemBtn = content.find('button.add-slide-button');
        if (sliderAddItemBtn.length) {
            sliderAddItemBtn.on('click', function () {
                var btn = $(this),
                    targetWrap = btn.attr('data-target'),
                    slideGroupTemplate = content.find(targetWrap + '[data-section-mod="template"]');

                slideGroupTemplate.find('button.slide-duplicate').trigger('click', 'add-slide');
            });
        }

        //slider mod slide group template
        if (content.find('table.ux-cb-module-slider-slide-group[data-section-mod="template"]').length) {
            var slideGroupTemplate = content.find('table.ux-cb-module-slider-slide-group[data-section-mod="template"]'),
                slideGroupParent = slideGroupTemplate.parent(),
                slideFields = slideGroupTemplate.find('[name]').serializeArray();

            $.post(ajaxurl, {
                'action': 'ux_cb_module_slider_slide_fields_ajax',
                'security': ux_cb_security.module_slider_slide_fields_nonce,
                'postID': postID,
                'moduleUnique': moduleUnique,
                'slideFields': slideFields
            }, function (result) {
                if (sliderAddItemBtn.length) {
                    sliderAddItemBtn.removeClass('disable');
                    if (result.length == 0) sliderAddItemBtn.trigger('click');
                }
                
                $.each(result, function (index, fields) {
                    var slideGroupClone = slideGroupTemplate.clone();

                    if (slideGroupClone.is('[data-section-mod="template"]')) {
                        slideGroupClone.removeAttr('data-section-mod');
                    }

                    slideGroupClone.addClass('slide-removed');
                    slideGroupClone.find('.ux-cb-module-slider-slide-group-tools > button').each(function (index, element) {
                        if ($(this).hasClass('slide-duplicate')) {
                            UxCB.fnModuleSliderSlideDuplicate($(this));
                        } else if ($(this).hasClass('slide-remove')) {
                            UxCB.fnModuleSliderSlideRemove($(this));
                        }
                    });

                    slideGroupClone.find('div.wp-picker-container').each(function (index, element) {
                        var colorContainer = $(this),
                            colorPickerParent = colorContainer.parent(),
                            colorPicker = colorContainer.find('.ux-cb-color-picker'),
                            colorPickerName = colorPicker.attr('name');

                        colorPicker.removeClass('wp-color-picker').val(fields[colorPickerName]);
                        colorPickerParent.append(colorPicker);
                        colorContainer.remove();
                        colorPicker.wpColorPicker();
                    });

                    if (slideGroupClone.find('.regular-text').length) {
                        slideGroupClone.find('.regular-text').each(function(){
                            var input = $(this);
                            var inputName = input.attr('name');
                            input.val(fields[inputName]);
                        })
                    }

                    if (slideGroupClone.find('.ux-cb-module-field-upload').length) {
                        slideGroupClone.find('.ux-cb-module-field-upload input').each(function (index, element) {
                            var input = $(this);
                            var inputName = input.attr('name');
                            if (input.prev().is('img')) {
                                input.prev().attr('src', fields[inputName]);
                            }

                            input.val(fields[inputName]);
                        });

                        UxCB.fnModuleFieldUpload(slideGroupClone.find('.ux-cb-module-field-upload'), moduleID);
                    }

                    if (slideGroupClone.find('.ux-cb-module-field-select').length) {
                        slideGroupClone.find('.ux-cb-module-field-select').each(function () {
                            var select = $(this),
                                selectName = select.attr('name');
                            select.val(fields[selectName]);
                        });
                    }


                    var slideGroupLast = slideGroupParent.find('table.ux-cb-module-slider-slide-group:last');
                    slideGroupLast.after(slideGroupClone);

                    setTimeout(function () {
                        slideGroupClone.removeClass('slide-removed');
                        UxCB.fnModuleSliderSlideRefresh(null, moduleID);
                    }, 310);


                });
                //result = $(result);

                //slideGroupTemplate.after(result);
            }, "json");
        }

        if (content.find('.custom-fonts-group').length) {
            function fnCustomFontsGroupAdd(addItem, content) {
                addItem.on('click', function () {
                    var last = content.find('.custom-fonts-group:last'),
                        clone = last.clone(),
                        cloneAdd = clone.find('button.add-item'),
                        cloneRemove = clone.find('button.remove-item');

                    cloneAdd.addClass('hidden');
                    cloneRemove.removeClass('hidden');
                    clone.find('option').removeAttr('selected');
                    clone.find('input').val('');
                    fnCustomFontsGroupRemove(cloneRemove, content);
                    //fnCustomFontsGroupAdd(cloneAdd, content);
                    last.after(clone);
                });
            }

            function fnCustomFontsGroupRemove(removeItem, content) {
                removeItem.on('click', function () {
                    var confirm = UxCB.fnModuleConfirm('Delete Item?'),
                        thisItem = $(this).parent();

                    if (confirm == true) {
                        thisItem.remove();
                    }
                });
            }

            content.find('.custom-fonts-group').each(function () {
                var customFontsGroup = $(this),
                    addItem = customFontsGroup.find('button.add-item'),
                    removeItem = customFontsGroup.find('button.remove-item');

                fnCustomFontsGroupAdd(addItem, content);
                fnCustomFontsGroupRemove(removeItem, content);
            });
        }

        if (content.find('.ux-cb-module-field-select-icons').length) {
            content.find('.ux-cb-module-field-select-icons').each(function () {
                var selectWrap = $(this),
                    selectIcons = selectWrap.find('a'),
                    selectInput = selectWrap.parent().find('input[name]'),
                    inputSearch = selectWrap.siblings('#search-icon'),
                    timeoutMark;

                selectIcons.on('click', function () {
                    var icon = $(this).find('i');
                    var iconVal = icon.attr('class');
                    var iconType = 'fontawesome';

                    selectIcons.removeClass('current');
                    $(this).addClass('current');
                    selectInput.val(iconVal);
                    return false;
                });

                //filter icons 
                inputSearch.on('keyup', function(e){
                    clearTimeout(timeoutMark);
                    timeoutMark = setTimeout(function() {
                        var sKey = e.target.value; 
                        selectIcons.each(function(){
                            $(this).show();
                            var socialname = ($(this).data('socialname')).toLowerCase();
                            if (sKey === '') {
                                    $(this).show();
                            } else {
                                if (socialname.indexOf(sKey) === -1){
                                    $(this).hide();
                                }
                            }
                        })
                    }, 500);
                    if(e.keyCode == 13) {
                        return false;
                    }
                }); 
            });
        }

        if (content.find('.ux-cb-module-field-mod-meta-fix-list').length) {
            content.find('.ux-cb-module-field-mod-meta-fix-list').each(function () {
                var currentList = $(this);

                $.post(ajaxurl, {
                    'action': 'ux_cb_module_field_mod_meta_fix_list_ajax',
                }).done(function (result) {
                    var ajaxContent = $(result);

                    currentList.html(result);

                    currentList.find('h6').on('click', function () {
                        var itemTable = $(this).next('table');
                        if (itemTable.is(':hidden')) {
                            itemTable.show();
                        } else {
                            itemTable.hide();
                        }
                    });

                    currentList.find('button').each(function () {
                        var btn = $(this),
                            moduleID = btn.attr('data-id'),
                            postID = btn.attr('data-postid'),
                            btnParent = btn.parent().parent(),
                            btnParents = btn.parents('.fix-item'),
                            metaKey = btnParent.find('.meta_key').text();

                        if (metaKey == 'module_id') {
                            var hasError = btnParents.find('tr.error');

                            btnParent.hide();
                            if (hasError.length == 1) {
                                btnParent.show();
                            }
                        }

                        btn.on('click', function () {
                            $.post(ajaxurl, {
                                'action': 'ux_cb_module_field_mod_meta_fix_button_ajax',
                                'security': ux_cb_security.module_field_mod_meta_fix_button_nonce,
                                'metaKey': metaKey,
                                'moduleID': moduleID,
                                'postID': postID
                            }).done(function (result) {
                                if (result == 'ok') {
                                    btn.attr('disabled', 'disabled');
                                    btnParent.removeClass('error').addClass('normal');
                                    btnParent.find('span.error').removeClass('error').addClass('normal').text('normal');


                                    var hasError = btnParents.find('tr.error');
                                    if (hasError.length == 1) {
                                        btnParents.find('tr.error').parent().show();
                                    }
                                }
                            });
                        });
                    });
                });
            });
        }

        if (isModule) {
            UxCB.modalBody.append(content);
            UxCB.modalBody.find('> .ux-cb-module-loading').addClass('hidden');
        } else {
            container.append(content);
        }

        if (!UxCBModules[moduleUnique]) {
            var fields = UxCB.modal.find('[name]').serializeArray();
            UxCBModules[moduleUnique] = fields;
        }

        const inputTopTeblet = UxCB.modal.find('#__ux_cb_module_top_padding_tablet'),
              inputBtmTeblet = UxCB.modal.find('#__ux_cb_module_bottom_padding_tablet');

        $.each(UxCBModules[moduleUnique], function (index, field) {
            switch (field['name']) {
                case '__ux_cb_module_top_padding':
                    UxCB.modal.find('#__ux_cb_module_top_padding').val(Number(modulePaddingTop));
                    break;

                case '__ux_cb_module_top_padding_mobile':
                    UxCB.modal.find('#__ux_cb_module_top_padding_mobile').val(Number(modulePaddingTopMobile));
                    break;

                case '__ux_cb_module_top_padding_tablet':
                    inputTopTeblet.val(Number(modulePaddingTopTablet));
                    break;    

                case '__ux_cb_module_bottom_padding':
                    UxCB.modal.find('#__ux_cb_module_bottom_padding').val(Number(modulePaddingBottom));
                    break;

                case '__ux_cb_module_bottom_padding_mobile':
                    UxCB.modal.find('#__ux_cb_module_bottom_padding_mobile').val(Number(modulePaddingBottomMobile));
                    break;

                case '__ux_cb_module_bottom_padding_tablet':
                    inputBtmTeblet.val(Number(modulePaddingBottomTablet));
                    break;    
            }
        });
 
        UxCB.modal.find('.padding-row').each(function(){
            const row = $(this)
            UxCB.fnMultiInputsLock(row)
        })
    }

    //function Fonts Definition Sync
    UxCB.fnFontsDefinitionSync = function (key) {
        var key = key || false,
            fontsResource = $('select[name="__ux_cb_module_fonts_resource"]'),
            newStyle = $('<style id="ux-fonts-js-face" type="text/css"></style>');

        if (!key) {
            if (fontsResource.length) {
                if (fontsResource.val() != 'none') {
                    key = fontsResource.val();
                }
            }
        }

        switch (key) {
            case 'upload-font':
                var newStyleText = '',
                    fieldUploadFonts = $('.ux-cb-module-field-upload-fonts'),
                    inputWoff2 = fieldUploadFonts.find('input[name="__ux_cb_module_fonts_resource_upload-font_woff2"]'),
                    inputWoff = fieldUploadFonts.find('input[name="__ux_cb_module_fonts_resource_upload-font_woff"]'),
                    inputTTF = fieldUploadFonts.find('input[name="__ux_cb_module_fonts_resource_upload-font_ttf"]');

                if (inputWoff2.val() || inputWoff.val() || inputTTF.val()) {
                    newStyleText += '@font-face {';
                    newStyleText += 'font-family: "ux-fonts-js-face";';

                    if (inputWoff2.val() != '') {
                        newStyleText += 'src: url("' + inputWoff2.val() + '") format("woff2");';
                    }
                    if (inputWoff.val() != '') {
                        newStyleText += 'src: url("' + inputWoff.val() + '") format("woff");';
                    }
                    if (inputTTF.val() != '') {
                        newStyleText += 'src: url("' + inputTTF.val() + '") format("truetype");';
                    }

                    newStyleText += '}';

                    if ($('head').find('#ux-fonts-js-face').length) {
                        $('head').find('#ux-fonts-js-face').text(newStyleText);
                    } else {
                        newStyle.text(newStyleText);
                        $('head').append(newStyle);
                    }
                } else {
                    if ($('head').find('#ux-fonts-js-face').length) {
                        $('head').find('#ux-fonts-js-face').remove();
                    }
                }
                $('.ux-cb-module-field-upload-review-content > *').css('font-family', 'ux-fonts-js-face');
                break;

            case 'system-font':
                var fieldSystemFonts = $('#__ux_cb_module_fonts_resource_system-font'),
                    fontFamily = fieldSystemFonts.find('select[name="__ux_cb_module_fonts_resource_system-font_family"]'),
                    fontWeight = fieldSystemFonts.find('select[name="__ux_cb_module_fonts_resource_system-font_weight"]'),
                    fontStyle = fieldSystemFonts.find('select[name="__ux_cb_module_fonts_resource_system-font_style"]'),
                    reviewContent = $('.ux-cb-module-field-upload-review-content > *');

                reviewContent.removeAttr('style');
                if (fontFamily.val() != '-1') {
                    reviewContent.css('font-family', fontFamily.attr('data-text'));
                }
                if (fontWeight.val() != '-1') {
                    reviewContent.css('font-weight', fontWeight.val());
                }
                if (fontStyle.val() != '-1') {
                    reviewContent.css('font-style', fontStyle.val());
                }

                break;

            case 'google-font':
                var fieldGoogleFonts = $('#__ux_cb_module_fonts_resource_google-font'),
                    fontFamily = fieldGoogleFonts.find('select[name="__ux_cb_module_fonts_resource_google-font_family"]'),
                    fontStyle = fieldGoogleFonts.find('select[name="__ux_cb_module_fonts_resource_google-font_style"]'),
                    reviewContent = $('.ux-cb-module-field-upload-review-content > *');

                if (fontFamily.val() != '-1') {
                    var fontLink = 'https://fonts.googleapis.com/css?family=' + fontFamily.val() + ':' + fontStyle.val();

                    if ($('head').find('#ux-fonts-js-face-link').length) {
                        $('head').find('#ux-fonts-js-face-link').attr('href', fontLink);
                    } else {
                        $('head').append('<link rel="stylesheet" id="ux-fonts-js-face-link" href="' + fontLink + '" type="text/css" media="screen" />');
                    }

                    reviewContent.css('font-family', fontFamily.attr('data-text'));
                }
                break;

            case 'adobe-typekit':
                var kitID = $('input[name="__ux_cb_module_fonts_resource_adobe-typekit-id"]'),
                    fieldAdobeTypekit = $('#__ux_cb_module_fonts_resource_adobe-typekit'),
                    fontFamily = fieldAdobeTypekit.find('select[name="__ux_cb_module_fonts_resource_adobe-typekit_family"]'),
                    fontStyle = fieldAdobeTypekit.find('select[name="__ux_cb_module_fonts_resource_adobe-typekit_style"]'),
                    reviewContent = $('.ux-cb-module-field-upload-review-content > *'),
                    variations = [];

                variations.n1 = 'font-weight: 100; font-style: normal; ';
                variations.i1 = 'font-weight: 100; font-style: italic; ';
                variations.n2 = 'font-weight: 200; font-style: normal; ';
                variations.i2 = 'font-weight: 200; font-style: italic; ';
                variations.n3 = 'font-weight: 300; font-style: normal; ';
                variations.i3 = 'font-weight: 300; font-style: italic; ';
                variations.n4 = 'font-weight: 400; font-style: normal; ';
                variations.i4 = 'font-weight: 400; font-style: italic; ';
                variations.n5 = 'font-weight: 500; font-style: normal; ';
                variations.i5 = 'font-weight: 500; font-style: italic; ';
                variations.n6 = 'font-weight: 600; font-style: normal; ';
                variations.i6 = 'font-weight: 600; font-style: italic; ';
                variations.n7 = 'font-weight: 700; font-style: normal; ';
                variations.i7 = 'font-weight: 700; font-style: italic; ';
                variations.n8 = 'font-weight: 800; font-style: normal; ';
                variations.i8 = 'font-weight: 800; font-style: italic; ';
                variations.n9 = 'font-weight: 900; font-style: normal; ';
                variations.i9 = 'font-weight: 900; font-style: italic; ';

                if (kitID.val() != '') {
                    if ($('head').find('#ux-fonts-js-face-link').length) {
                        $('head').find('#ux-fonts-js-face-link').attr('href', 'https://use.typekit.net/' + kitID.val() + '.css');
                    } else {
                        $('head').append('<link rel="stylesheet" id="ux-fonts-js-face-link" href="https://use.typekit.net/' + kitID.val() + '.css" type="text/css" media="screen" />');
                    }
                    reviewContent.removeAttr('style');
                    if (fontStyle.val() != '-1') {
                        reviewContent.attr('style', variations[fontStyle.val()]);
                    }
                    if (fontFamily.val() != '-1') {
                        reviewContent.css('font-family', fontFamily.attr('data-text'));
                    }
                }
                break;
        }

    }

    //function module field upload
    UxCB.fnModuleFieldUpload = function (content, moduleID) {
        content.each(function () {
            var uploadContainer = $(this),
                uploadAddBtn = uploadContainer.find('button.add'),
                uploadRemoveBtn = uploadContainer.find('button.remove'),
                uploadInput = uploadContainer.find('> input'),
                uploadName = uploadInput.attr('name'),
                uploadImage = uploadContainer.find('.image'),
                uploadImageSvg = uploadImage.find('> img[src$=".svg"]'),
                uploadPlaceholder = uploadImage.find('.placeholder'),
                libraryType = uploadContainer.data('format');

            if (uploadContainer.parent().is('.ux-cb-module-field-upload-fonts')) {
                libraryType = ['application', 'image'];
            }

            if (uploadImageSvg.length) {
                var svgURL = uploadImageSvg.attr('src');
                $.get(svgURL, 'html').done(function (result) {
                    var svg = $(result).find('svg');

                    uploadImageSvg.parent().append(svg);
                    UxCB.fnModuleSvgProcess(svg, 'single-image');
                    uploadImageSvg.remove();
                });
            }

            uploadAddBtn.on('click', function () {
                var frame = wp.media({
                    title: 'Choose Image',
                    multiple: false,
                    library: {
                        type: libraryType
                    },
                    button: {
                        text: 'Select'
                    }
                });

                frame.on('select', function () {
                    var first = frame.state().get('selection').first().toJSON();
                    var attachments = frame.state().get('selection').toJSON();

                    if (moduleID == 'ux-cb-fonts-definition') {
                        uploadInput.val(first['url']);
                        UxCB.fnFontsDefinitionSync('upload-font');
                    } else {
                        uploadImage.find('img').remove();
                        uploadImage.find('svg').remove();

                        if (first['subtype'] == 'svg+xml') {
                            $.get(first['url'], 'html').done(function (result) {
                                var svg = $(result).find('svg');

                                uploadImage.append(svg);
                                UxCB.fnModuleSvgProcess(svg, moduleID);

                            });
                        } else {
                            uploadImage.append('<img src="' + first['url'] + '">');
                        }

                        uploadImage.find('input[name="' + uploadName + '-url"]').remove();
                        uploadImage.append('<input type="hidden" name="' + uploadName + '-url" value="' + first['url'] + '">');
                        uploadInput.val(first['id']);

                        setTimeout(function () {
                            if (uploadImage.find('img').length || uploadImage.find('svg').length) {
                                uploadRemoveBtn.show();
                                uploadPlaceholder.hide();
                            } else {
                                uploadPlaceholder.show();
                            }
                        }, 100);
                    }
                });

                frame.open();
            });

            uploadRemoveBtn.on('click', function () {
                uploadImage.find('img, svg').remove();
                uploadInput.val('');
                uploadPlaceholder.show();

                if (moduleID != 'ux-cb-fonts-definition') {
                    uploadRemoveBtn.hide();
                }
                UxCB.fnFontsDefinitionSync('upload-font');
            });
        });
    }

    //function module slider slide duplicate
    UxCB.fnModuleSliderSlideDuplicate = function (btn) {
        btn.on('click', function (event, mod) {
            var btn = $(this),
                slideGroup = btn.parents('table.ux-cb-module-slider-slide-group'),
                slideGroupIndex = Number(slideGroup.attr('data-index')),
                slideGroupParent = slideGroup.parent(),
                slideGroups = slideGroupParent.find('table.ux-cb-module-slider-slide-group[data-section-mod!="template"]'),
                moduleID = UxCB.modalBody.find('[name="module_id"]').val(),
                slideGroupClone = slideGroup.clone(),
                slideUrlInputs = slideGroupClone.find('input[type="url"]'),
                sliderSelectors = slideGroup.find('select'),
                sliderImgPlcehoder = slideGroupClone.find('.placeholder'),
                sliderRegularText = slideGroupClone.find('.regular-text');

            if (sliderSelectors.length && mod !== 'add-slide') {
                var sliderGroupCloneSelectors = slideGroupClone.find('select');
                sliderSelectors.each(function(index){console.log(sliderGroupCloneSelectors[index])
                    $(sliderGroupCloneSelectors[index]).val($(this).val()) 
                })
            }

            if (mod === 'add-slide') { 
                slideUrlInputs.val('');
                sliderRegularText.val('');
                sliderImgPlcehoder.removeClass('hidden');
            }

            if (slideGroupClone.is('[data-section-mod="template"]')) {
                slideGroupClone.removeAttr('data-section-mod');
            }

            slideGroupClone.addClass('slide-removed');
            slideGroupClone.find('.ux-cb-module-slider-slide-group-tools > button').each(function (index, element) {
                let btn = $(this);
                if (btn.hasClass('slide-duplicate')) {
                    UxCB.fnModuleSliderSlideDuplicate(btn);
                } else if (btn.hasClass('slide-remove')) {
                    UxCB.fnModuleSliderSlideRemove(btn);
                }
            });

            slideGroupClone.find('div.wp-picker-container').each(function (index, element) {
                var colorContainer = $(this),
                    colorPickerParent = colorContainer.parent(),
                    colorPicker = colorContainer.find('.ux-cb-color-picker');

                if (mod === 'add-slide') colorPicker.val('');
                colorPicker.removeClass('wp-color-picker');
                colorPickerParent.append(colorPicker);
                colorContainer.remove();
                colorPicker.wpColorPicker();
            });

            if (slideGroupClone.find('.ux-cb-module-field-upload').length) {
                UxCB.fnModuleFieldUpload(slideGroupClone.find('.ux-cb-module-field-upload'), moduleID);
            }

            var slideGroupLast = slideGroupParent.find('table.ux-cb-module-slider-slide-group:last');

            slideGroupLast.after(slideGroupClone);
            UxCB.modalBodyScrollTop = UxCB.modalBody.scrollTop();
            if (mod == 'add-slide') {
                if (!slideGroupLast.is('[data-section-mod="template"]')) {
                    UxCB.modalBodyScrollTop = slideGroupLast.position().top + slideGroupLast.outerHeight();
                }
            } else {
                UxCB.modalBodyScrollTop = UxCB.modalBodyScrollTop + slideGroupClone.outerHeight();
            }

            if (!slideGroupLast.is('[data-section-mod="template"]')) {
                UxCB.modalBody.animate({
                    'scrollTop': UxCB.modalBodyScrollTop
                }, 300);
            }

            setTimeout(function () {
                slideGroupClone.removeClass('slide-removed');
                UxCB.fnModuleSliderSlideRefresh(null, moduleID);
            }, 310);

            //wpUploader.find('.ux-cb-color-picker').wpColorPicker();
        });
    }

    //function module slider slide remove
    UxCB.fnModuleSliderSlideRemove = function (btn) {
        btn.on('click', function () {

            var slideGroup = btn.parents('table.ux-cb-module-slider-slide-group'),
                slideGroupParent = slideGroup.parent(),
                moduleID = UxCB.modalBody.find('[name="module_id"]').val();

            slideGroup.addClass('slide-removed');
            setTimeout(function () {
                slideGroup.remove();
                UxCB.fnModuleSliderSlideRefresh(null, moduleID);

                var slideGroupLast = slideGroupParent.find('table.ux-cb-module-slider-slide-group:last');
                UxCB.modalBodyScrollTop = UxCB.modalBody.scrollTop();
                UxCB.modalBodyScrollTop = UxCB.modalBodyScrollTop - slideGroup.outerHeight();
                UxCB.modalBody.animate({
                    'scrollTop': UxCB.modalBodyScrollTop
                }, 300);
            }, 310);

        });
    }

    //function module slider slide refresh
    UxCB.fnModuleSliderSlideRefresh = function (content, moduleID) {
        content = content || UxCB.modalBody;
        var subGroup = content.find('table.ux-cb-module-slider-slide-group[data-section-mod!="template"]');
        if (subGroup.length) {
            var slideGroupNum = subGroup.length;
            var subTit = moduleID === 'tabs' ? 'Tab' : moduleID;
            content.find('table.ux-cb-module-slider-slide-group[data-section-mod!="template"] button.slide-remove').removeClass('hidden');
            subGroup.each(function (index, element) {
                var btnRemove = $(this).find('.slide-remove'),
                    slideGroupIndex = index + 1,
                    slideGroupTitle = $(this).find('.ux-cb-module-slider-slide-group-title');

                if (slideGroupNum == 1) {
                    btnRemove.addClass('hidden');
                }

                $(this).attr('data-index', index);
                slideGroupTitle.html(subTit + ' ' + slideGroupIndex++);

                /*btnRemove.removeClass('hidden');
                if(index == 0){
                    btnRemove.addClass('hidden');
                }*/
            });
        }
    }

    //function module masonry grid quick creating
    UxCB.fnModuleMasonryGridQuickCreating = function (galleryLists) {
        if (galleryLists.length) {
            var quickCreating = galleryLists.parent().find('.ux-cb-module-field-gallery-quick-creating');

            if (quickCreating.length) {
                if (!quickCreating.hasClass('on')) {
                    quickCreating.addClass('on');
                    quickCreating.find('> li.has-gs').each(function () {
                        $(this).on('click', function () {
                            var confirm = UxCB.fnModuleConfirm('Are you sure? It will cover the current layout.');
                            if (confirm == true) {
                                var grid = galleryLists[0].querySelector('.grid-stack').gridstack,
                                    listsGridCount = galleryLists.find('.grid-stack > .grid-stack-item').length,
                                    thisGrid = $(this),
                                    thisGridCount = $(this).find('.grid-stack > .grid-stack-item').length;

                                if (grid) {
                                    var listGridItems = galleryLists.find('.grid-stack > .grid-stack-item');

                                    listGridItems.each(function (a) {
                                        var listGridItem = $(this).clone(),
                                            targetGridItem = thisGrid.find('.grid-stack > .grid-stack-item').eq(a);
                                        
                                        grid.removeWidget($(this));
                                        if (targetGridItem.length) {
                                            var x = targetGridItem.attr('data-gs-x'),
                                                y = targetGridItem.attr('data-gs-y'),
                                                width = targetGridItem.attr('data-gs-width'),
                                                height = targetGridItem.attr('data-gs-height');

                                            listGridItem.find('> .ui-resizable-handle').remove();
                                            listGridItem.attr({
                                                'data-gs-x': x,
                                                'data-gs-y': y,
                                                'data-gs-width': width,
                                                'data-gs-height': height
                                            });
                                            grid.addWidget(listGridItem[0], {x:x, y:y, width:width, height:height});
                                        } else {
                                            grid.addWidget(listGridItem[0], {x:0, y:0, width:6, height:6, autoPosition:true});
                                        }

                                        listGridItem.on('click',function(e){
                                            if(e.target.className == 'grid-item-remove dashicons dashicons-no-alt'){
                                                grid.removeWidget(listGridItem);
                                            }
                                            if(e.target.className == 'grid-item-replace'){
                                                UxCB.fnCallbackReplaceImage(e, listGridItem)
                                            }
                                            return false;
                                        })
                                    });
                                }
                            }
                        });

                        $(this).find('.grid-stack').find('.grid-stack-item-content').css({
                            'left': 1 + 'px',
                            'right': 1 + 'px'
                        });

                        var hasGrid = this.querySelector('.grid-stack').gridstack;
                        if (!hasGrid) {
                            var cellHeight = UxCB.fnGridstackCellHeight($(this), 1);
                            // $(this).find('.grid-stack').gridstack({
                            //     verticalMargin: 2,
                            //     width: 24,
                            //     cellHeight: cellHeight*0.5,
                            //     staticGrid: true
                            // });
                            GridStack.init({
                                verticalMargin: 2,
                                column: 24,
                                cellHeight: cellHeight*0.5,
                                staticGrid: true
                            },$(this).find('.grid-stack'))
                        }
                    });
                }
            }
        }
    }

    //callback click replace image
    UxCB.fnCallbackReplaceImage = function(e, gridstackItem){ 
        if (e.target.className === 'grid-item-replace') {
            var frame = wp.media({
                title: 'Choose Image',
                multiple: false,
                library: {
                    type: ['image/jpeg', 'image/gif', 'image/png','image/webp', 'image/bmp', 'image/tiff', 'image/x-icon']
                },
                button: {
                    text: 'Select'
                }
            });

            frame.on('select', function () {
                var first = frame.state().get('selection').first().toJSON();
                gridstackItem.find('.grid-stack-item-content').css({backgroundImage:'url('+first['url']+')'});
                gridstackItem.attr('data-postid',first['id']);
                if (gridstackItem.find('.grid-item-con-text-show').length) {
                    gridstackItem.find('.grid-item-con-text-show .grid-item-tit').html(first['title']);
                } 
            });

            frame.open();
        }
    }

    //function module masonry grid - add new images from Media Library
    UxCB.fnModuleMasonryGridAddMedia = function(galleryLists,galleryItem){
        var removeButton = '<button type="button" class="grid-item-remove dashicons dashicons-no-alt"></button>',
            replaceButton = '<button type="button" class="grid-item-replace"></button>',
            grid = galleryLists[0].querySelector('.grid-stack').gridstack,
            gridItemSpacingHalf = grid ? grid.opts.verticalMargin / 2 : ''; 
        galleryItem = $(galleryItem);
        galleryItem.each(function (index, element) {
            var gridItem = $(this); 
            if (grid) {
                grid.addWidget(this, {x:0, y:0, width:12, height:12, autoPosition:true});
            }
            gridItem.append(removeButton);
            gridItem.append(replaceButton);
            gridItem.find('.grid-stack-item-content').append('<div class="grid-item-con-text-show"><h2 class="grid-item-tit">' + gridItem.data('title') + '</h2></div>');
            gridItem.on('click',function(e){
                if(e.target.className == 'grid-item-remove dashicons dashicons-no-alt'){
                    grid.removeWidget(gridItem);
                }
                if(e.target.className == 'grid-item-replace'){
                    UxCB.fnCallbackReplaceImage(e, gridItem)
                }
                return false;
            })   
        });
    }

    //function module masonry grid images
    //gridstack editor: attachment source
    UxCB.fnModuleMasonryGridImages = function (galleryLists, moduleUnique, galleryImages, galleryButton, galleryItem) {
        var postID = $('#post_ID').val(),
            galleryButtonText = galleryButton.text(),
            removeButton = '<button type="button" class="grid-item-remove dashicons dashicons-no-alt"></button>',
            replaceButton = '<button type="button" class="grid-item-replace"></button>';
        galleryLists.addClass('hasgrid');

        if (galleryLists.find('.grid-stack').length ) {
            UxCB.fnModuleMasonryGridAddMedia(galleryLists,galleryItem);
            UxCB.fnModuleMasonryGridQuickCreating(galleryLists);
        } else {
            // if (galleryImages.length) { //when all images are removed and added image(s) from Media Library
            //     UxCB.fnModuleMasonryGridAddMedia(galleryLists,galleryItem);
            // } else {
                galleryButton.attr('disabled', 'disabled').text('loading layout');
                $.post(ajaxurl, {
                    'action': 'ux_cb_module_field_custom_grid_layouts_ajax',
                    'security': ux_cb_security.custom_grid_layouts_nonce,
                    'postID': postID,
                    'source': 'attachment',
                    'moduleUnique': moduleUnique,
                    'galleryImages': galleryImages,
                    'taxonomy': 'ux-attachment-cat',
                    'catID': '-1'
                }).done(function (result) {
                    var content = $('<div class="ux_cb_module_field_custom_grid_layouts_ajax"><span class="toggle-expand"></span>' + result + '</div>'),
                        itemSpacingWrapH = $('#__ux_cb_module_masonry_grid_item_spacing_h_0'),
                        itemSpacingWrapV = $('#__ux_cb_module_masonry_grid_item_spacing_v_0'),
                        itemSpacingH = 0,
                        itemSpacingHalfH = 0,
                        itemSpacingV = 0,
                        itemSpacingHalfV = 0; 

                    content.find('.grid-stack-item').append(removeButton);
                    content.find('.grid-stack-item').append(replaceButton);

                    galleryLists.html(content);
                    galleryButton.removeAttr('disabled').text(galleryButtonText); 

                    if (galleryLists.find('.grid-stack').length) {
                        var gridStack = galleryLists.find('.grid-stack');
                      itemSpacingH = itemSpacingWrapH.val()
                      if (itemSpacingH != '') { 
                        if (itemSpacingH > 0) { 
                          itemSpacingHalfH = Number(itemSpacingH) / 2; 
                        }
                        gridStack.css({
                          '--itemSpaceHalf-h': itemSpacingHalfH + 'px'
                        });
                      }
                      
                      if (itemSpacingWrapV.val() != '') {
                        itemSpacingV = itemSpacingWrapV.val();
                        if (itemSpacingV > 0) { 
                          itemSpacingHalfV = Number(itemSpacingV) / 2;
                        }
                        gridStack.css({
                          '--itemSpaceHalf-v': itemSpacingHalfV + 'px'
                        });
                      }

                        var cellHeight = UxCB.fnGridstackCellHeight(galleryLists, 0); 
                        GridStack.init({
                            verticalMargin: 0,
                            column: UxCB.gridstackColumns,
                            cellHeight: cellHeight,
                            float: true,
                            resizable: {
                                handles: 'e, se, s, sw, w'
                            }
                        },gridStack)

                        UxCB.fnModuleMasonryGridQuickCreating(galleryLists);

                        galleryLists.find('.grid-stack-item').each(function(){
                            var gridstackItem = $(this) 
                            gridstackItem.on('click', function(e){
                                UxCB.fnCallbackReplaceImage(e, gridstackItem)
                                return false;
                            })
                        })
                    }
                    
                    var grid = content[0].querySelector('.grid-stack') ? content[0].querySelector('.grid-stack').gridstack : null;
                    
                    if (grid && galleryLists) {
                        UxCB.fnGridStackFloatClick(grid,galleryLists);
                        UxCB.fnGridStackEditorExpand(content, grid);
                    }
                    content.find('.grid-item-remove').on('click', function () { 
                        var gridItem = $(this).parent();
                        grid.removeWidget(gridItem);
                        return false;
                    });
                    
                });
            //}//endif
        }

    }

    //function gridstack editor Float btn click
    UxCB.fnGridStackFloatClick = function(grid,galleryLists){
        galleryLists.siblings('.float-top-wrap').css({visibility:'visible'});
        var gridFloatBtn = galleryLists.siblings('.float-top-wrap').find('.float-top');
        if (UxCB.gridStackFloat === 'off') {
            grid.engine.float = false;
            gridFloatBtn.removeClass('float-true');
            gridFloatBtn.html('OFF');
        }
        gridFloatBtn.on('click',function(){
            var btn = $(this)
            if (grid.engine.float === true) {
                grid.engine.float = false;
                btn.removeClass('float-true');
                btn.html('OFF');
                localStorage.setItem('gridStackFloat','off');
            } else {
                grid.engine.float = true;
                btn.addClass('float-true');
                btn.html('ON');
                localStorage.setItem('gridStackFloat','on');
            }
            return false;
        })
    }

    //function module bg color
    UxCB.fnModuleFieldBgColor = function (btn) {
        btn.on('click', function () {
            var container = $(this).parent('.ux-cb-module-field-theme-color');
            var containerInput = container.find('input');
            var colorValue = $(this).data('value');

            container.find('button').removeClass('active');
            $(this).addClass('active');
            containerInput.val(colorValue);
        });
    }

    //function module field item clone
    UxCB.fnModuleFieldItemClone = function (btn) {
        btn.on('click', function () {
            var itemThis = $(this).parent('li'),
                itemParent = itemThis.parent('ul'),
                itemClone = itemThis.clone(),
                itemCloneButton = itemClone.find('.clone'),
                itemEdit = itemClone.find('.edit'),
                itemRemove = itemClone.find('.remove'),
                itemUndo = itemClone.find('.undo');

            itemClone.find('> h6').append(' (clone)');

            UxCB.fnModuleFieldItemClone(itemCloneButton);
            UxCB.fnModuleFieldItemEdit(itemEdit);
            UxCB.fnModuleFieldItemRemove(itemRemove, itemParent);
            UxCB.fnModuleFieldItemUndo(itemRemove, itemParent);

            itemParent.append(itemClone);
        });
    }

    //function module field item edit
    UxCB.fnModuleFieldItemEdit = function (btn, itemType) {
        itemType = itemType || false;
        btn.on('click', function (event, a) {
            var itemThis = $(this).parent('li'),
                itemParent = itemThis.parent('ul'),
                itemInput = itemThis.find('input[name]'),
                itemParents = itemThis.parents('.ux-cb-module-fields-container'),
                tabSectionSettingsTab = itemParents.find('.ux-cb-module-field-region-tab[data-id="item-settings"]'),
                tabSectionSettingsContent = itemParents.find('.ux-cb-module-field-region-content[id="item-settings"]'),
                itemFields = tabSectionSettingsContent.find('[name]').serializeArray();

            if (UxCB.pluginPage.length) {
                if (a == 'itemsAdd') {
                    tabSectionSettingsContent.find('[name="__ux_cb_module_fonts_resource"]').val('none').trigger('change');
                    tabSectionSettingsContent.find('[name="__ux_cb_module_fonts_style_name"]').val('');
                    //tabSectionSettingsContent.find('.ux-cb-module-fonts-resource-wrap').html('');
                    tabSectionSettingsContent.find('button.item-save-button').addClass('itemsAdd');
                } else {
                    var unique = itemThis.find('input[name="_ux_cb_module_fonts_items"]').val(),
                        unique = UxCB.fnClearTrim(unique);

                    $.post(ajaxurl, {
                        'action': "ux_cb_fonts_load_font",
                        'security': ux_cb_security.fonts_load_font_nonce,
                        'unique': unique
                    }, function (result) {
                        tabSectionSettingsContent.find('[name]').each(function () {
                            var input = $(this);
                            var name = $(this).attr('name');
                            $.each(result, function (index, field) {
                                if (field.name == name) {
                                    input.val(field.value);

                                    if (name == '__ux_cb_module_fonts_resource') {
                                        input.trigger('change', ['itemsEdit', result]);
                                    } else if (name == '__ux_cb_module_fonts_enable_base64') {
                                        if (input.prev().is('button.ux-cb-module-field-switch')) {
                                            var currentInputValue = field.value;
                                            if (currentInputValue == '') {
                                                currentInputValue = 'off';
                                            }

                                            //if(field.value == 'on'){
                                            if (!input.prev().hasClass(field.value)) {
                                                input.prev().trigger('click');
                                            }
                                            //}
                                        }
                                    }
                                }
                            });
                        });
                        UxCB.fnFontsDefinitionSync();

                        //tabSectionSettingsContent
                    }, "json");
                }
            } else {
                if (itemType == 'textGroup') {
                    var td = itemParent.parents('td'),
                        tdWidth = td.width(),
                        ulParent = itemParent.parent(),
                        itemsName = itemParent.attr('data-set-name'),
                        itemInput = itemThis.find('input[name="' + itemsName + '"]'),
                        textGroup = ulParent.find('.ux-cb-module-field-text-group'),
                        selectGroup = textGroup.find('[name^="textGroupFontsGroup"]'),
                        applyButton = textGroup.find('button.textGroupApply'),
                        itemTitle = itemThis.find('h6').text();

                    tdWidth = tdWidth + 5;
                    textGroup.find('th > span').text(itemTitle);

                    ulParent.css({ 
                        'transform': 'translateX(-' + tdWidth + 'px)'
                    });

                    textGroup.css('display', 'inline-block');

                    if (selectGroup.length) {
                        selectGroup.each(function () {
                            var item = $(this),
                                selectName = item.attr('name'),
                                selectID = item.attr('id'),
                                selectSlug = selectName.replace('textGroupFontsGroup_', ''),
                                mapInput = itemThis.find('input[name="' + itemsName + '_' + itemInput.val() + '_' + selectSlug + '"]');

                            if (selectSlug == 'color') {
                                if (mapInput.val() != '') {
                                    item.wpColorPicker('color', mapInput.val());
                                } else {
                                    var selectParent = item.parents('.wp-picker-container');
                                    selectParent.find('.wp-color-result').removeAttr('style');
                                }

                            } else if (selectSlug == 'spacing') {
                                var selectNum = selectID.replace('textGroupFontsGroup_spacing_', ''),
                                    mapInputVal = mapInput.val().split(',');

                                item.val(mapInputVal[Number(selectNum)]);
                            } else {
                                item.val(mapInput.val());
                            }
                        });
                    }

                    applyButton.one('click', function () {
                        ulParent.css({ 
                            'transform': 'translateX(0px)'
                        });
                        textGroup.css('display', 'none');

                        var spacingVal = [];

                        if (selectGroup.length) {
                            selectGroup.each(function () {
                                var item = $(this),
                                    selectName = item.attr('name'),
                                    selectSlug = selectName.replace('textGroupFontsGroup_', ''),
                                    mapInput = itemThis.find('input[name="' + itemsName + '_' + itemInput.val() + '_' + selectSlug + '"]');

                                if (selectSlug == 'spacing') {
                                    spacingVal.push(item.val());
                                    mapInput.val(spacingVal.join(','));
                                } else {
                                    mapInput.val(item.val());
                                }
                            });
                        }
                    });

                } else {
                    itemInput = itemThis.find('input[name], textarea')
                    // click edit item, Item Settings
                    itemInput.each(function () {
                        var input = $(this),
                            inputName = input.attr('name'),
                            inputValue = input.val(),
                            settings = tabSectionSettingsContent.find('[name="' + inputName + '"]');

                        if (input[0].tagName !== 'TEXTAREA') {
                            inputValue = inputValue.split(',');
                        }

                        if (settings.length) {
                            //setting is the options array of the sub-item tab
                            settings.each(function (index, element) {
                                var setting = $(this);
                                var settingName = setting.attr('name');

                                if (setting.hasClass('ux-cb-color-picker')) {
                                    var settingParent = setting.parents('.wp-picker-container');
                                    if (inputValue) {
                                        settingParent.find('.wp-color-result').attr('style', 'background-color: ' + inputValue + ';');
                                    } else {
                                        settingParent.find('.wp-color-result').removeAttr('style');
                                    }
                                }

                                if (setting.prev().is('button.ux-cb-module-field-switch')) {
                                    var currentInputValue = inputValue[index];
                                    if (currentInputValue == '') {
                                        currentInputValue = 'off';
                                    }

                                    if (inputValue[index] == 'on') {
                                        if (!setting.prev().hasClass(inputValue[index])) {
                                            setting.prev().trigger('click');
                                        }
                                    }
                                }

                                if (setting.prev().is('.ux-cb-module-field-select-icons')) {
                                    var currentInputValue = inputValue[index];
                                    //only stay social className like fa-facebook
                                    if (currentInputValue != '') {
                                        currentInputValue = currentInputValue.match(/fa-[a-z0-9-]{2,}/);
                                        if (currentInputValue.length && currentInputValue[0]) {
                                            setting.prev('.ux-cb-module-field-select-icons').find('.current').removeClass('current');
                                            setting.prev('.ux-cb-module-field-select-icons').find('i.' + currentInputValue[0]).parent().addClass('current');
                                        }
                                    }
                                }

                                if (setting.parent().is('.ux-cb-module-field-upload')) {
                                    var uploadImage = setting.parent().find('> .image'),
                                        uploadPlaceholder = uploadImage.find('.placeholder'),
                                        uploadAddBtn = setting.parent().find('button.add'),
                                        uploadRemoveBtn = setting.parent().find('button.remove');

                                    uploadRemoveBtn.hide();
                                    uploadPlaceholder.show();

                                    if (inputValue[index] != '') {
                                        uploadImage.append('<i class="ux-loading" style="line-height:150px;font-size:.7em">Processing</i>');
                                        uploadPlaceholder.hide();
                                        uploadAddBtn.hide()
                                        $.post(ajaxurl, {
                                            'action': "ux_cb_field_upload_get_image",
                                            'security': ux_cb_security.field_upload_get_image_nonce, 
                                            'postID': inputValue[index]
                                        }, function (result) {
                                            const loading = uploadImage.find('.ux-loading');
                                            uploadImage.find('img').remove();
                                            uploadImage.find('svg').remove();

                                            if (result === null) return;

                                            if (result['post_mime_type'] == 'svg+xml') {
                                                $.get(result['guid'], 'html').done(function (result) {
                                                    var svg = $(result).find('svg');

                                                    uploadImage.append(svg);
                                                });
                                            } else {
                                                uploadImage.append(() => {
                                                    loading.remove()
                                                    return '<img src="' + result['guid'] + '">'
                                                });
                                            }

                                            setTimeout(function () {
                                                if (uploadImage.find('img').length || uploadImage.find('svg').length) {
                                                    uploadRemoveBtn.show();
                                                    // uploadPlaceholder.hide();
                                                } else {
                                                    uploadPlaceholder.show();
                                                }
                                                if (loading.length) loading.remove()
                                                uploadAddBtn.show()
                                            }, 100)
                                        }, 'json');
                                    }
                                }

                                if (input[0].tagName === 'TEXTAREA') {
                                    setting.val(inputValue);
                                } else {
                                    setting.val(inputValue[index]);
                                }

                                if (setting.hasClass('mini-textarea')){
                                    UxCB.miniTextareaId = setting.attr('id')
                                    UxCB.wpEditorInit(UxCB.miniTextareaId, {
                                        tinymce: { 
                                            wpautop: false,
                                            plugins : 'charmap colorpicker hr lists paste tabfocus textcolor fullscreen wordpress wpautoresize wpeditimage wpemoji wpgallery wplink wptextpattern',
                                            toolbar1: 'styleselect,formatselect,forecolor,bold,italic,alignleft,aligncenter,alignright,bullist,numlist,link,undo,redo,removeformat',
                                            textarea_rows : 20, 
                                            style_formats: [  
                                              { title: 'Font Size', items: UxCB.fontSizeArr }, 
                                            ],
                                            quicktags: {buttons: 'strong,em,link,block,del,ins,img,ul,ol,li,code,more,close'},
                                            mediaButtons: true
                                        }
                                    });
                                }
                            });
                        }
                    });
                    UxCB.modalSave.hide();
                }
            }

            itemParent.find('> li').removeClass('active');
            itemThis.addClass('active');
            tabSectionSettingsTab.removeClass('hidden').trigger('click');
        });
    }

    //function module field item remove
    UxCB.fnModuleFieldItemRemove = function (btn, itemsContainer) {
        btn.on('click', function () {
            var item = $(this).parent(),
                itemParents = btn.parents('.ux-cb-module-fields-container'),
                moduleID = itemParents.find('[name="module_id"]').val();

            if (moduleID != 'ux-cb-fonts-definition') {
                var containerName = itemsContainer.attr('data-set-name'),
                    itemInput = item.find('input[name="' + containerName + '"]'),
                    itemInputVal = itemInput.val();

                item.find('button').addClass('hidden');
                item.find('button.undo').removeClass('hidden');
                item.find('h6').css('color', '#eee');
                itemInput.val(itemInputVal + '_disabled');

                //var confirm = UxCB.fnModuleConfirm('Delete Item?');
                //if(confirm == true){
                if (moduleID === 'button' || moduleID === 'social-media' || moduleID === 'contact-form' || moduleID === 'accordion' || moduleID === 'group') {
                    if (itemsContainer.find('> li').length > 1) {
                        item.remove();
                    } else {
                        item.addClass('hidden');
                        item.find('h6').text('Button 1');
                        item.find('input').val('');
                    }
                }
                //}
            } else {
                var confirm = UxCB.fnModuleConfirm('Delete Item?');
                if (confirm == true) {
                    if (itemsContainer.find('> li').length > 1) {
                        item.remove();
                    } else {
                        item.addClass('hidden');
                        switch(moduleID){
                            case 'button':
                                item.find('h6').text('Button 1');
                                break;
                            case 'social-media':
                                item.find('h6').text('Link 1');
                                break;
                            case 'contact-form':
                                item.find('h6').text('Field 1');
                                break;
                            case 'accordion':
                                item.find('h6').text('Item 1');
                                break;
                            case 'group':
                                item.find('h6').text('Slide 1');
                                break;    
                            default:
                                item.find('h6').text('Button 1');
                                break;

                        }
                        item.find('input').val('');
                    }
                }
            }
        });
    }

    //function module field item undo
    UxCB.fnModuleFieldItemUndo = function (btn, itemsContainer) {
        btn.on('click', function () {
            var item = $(this).parent(),
                itemParents = btn.parents('.ux-cb-module-fields-container'),
                moduleID = itemParents.find('[name="module_id"]').val();

            if (moduleID != 'ux-cb-fonts-definition') {
                var containerName = itemsContainer.attr('data-set-name'),
                    itemInput = item.find('input[name="' + containerName + '"]'),
                    itemInputVal = itemInput.val();

                item.find('button').removeClass('hidden');
                item.find('button.undo').addClass('hidden');
                item.find('h6').removeAttr('style');

                itemInput.val(itemInputVal.replace('_disabled', ''));
            }
        });
    }

    //function gridstack cellHeight
    UxCB.fnGridstackCellHeight = function (ajaxContentContainer, verticalMargin) {
        var gridStackItemOne = ajaxContentContainer.find('.grid-stack > .grid-stack-item').eq(0),
            cellHeight = 30;

        if (gridStackItemOne.length) {
            var thisItemWidth = gridStackItemOne.width(),
                thisItemGsWidth = Number(gridStackItemOne.attr('data-gs-width')),
                thisItemGsHeight = Number(gridStackItemOne.attr('data-gs-height')),
                thisCellHeight = thisItemWidth / thisItemGsWidth;

            cellHeight = thisCellHeight - verticalMargin;
        }

        return cellHeight;
    }

    //function handle gridstack expand
    UxCB.fnGridStackEditorExpand = function(content, grid){
        var ajaxContentContainer = content.parent('div'),
            oldWidth =  ajaxContentContainer.width(),
            oldCellH = grid.cellHeight();
        if ( UxCB.gridStackExpand === 'on' ) {
            ajaxContentContainer.addClass('extend_custom_grid_editor')
        }
        setTimeout(function () {
            var newWidth =  ajaxContentContainer.width(),
                newCellH = oldCellH * (newWidth / oldWidth);
            grid.cellHeight(newCellH) 
        }, 50);
        content.on('click', function(e) {
            if (e.target.className === 'toggle-expand') {
                if (ajaxContentContainer.hasClass('extend_custom_grid_editor')){
                    ajaxContentContainer.removeClass('extend_custom_grid_editor');
                    localStorage.setItem('gridStackExpand','off');
                } else {
                    ajaxContentContainer.addClass('extend_custom_grid_editor');
                    localStorage.setItem('gridStackExpand','on');
                }
                setTimeout(function () {
                    var newWidth =  ajaxContentContainer.width(),
                        newCellH = oldCellH * (newWidth / oldWidth);
                    grid.cellHeight(newCellH) 
                }, 50);
                return false;
            }
        });
    }

    //function module field custom grid layouts
    //gridstack editor: portfoli,post,woo source
    UxCB.fnModuleFieldCustomGridLayouts = function (btn) {
        btn.on('click', function () {
            var tabCustomGridLayoutsSettingsTab = UxCB.modalBody.find('.ux-cb-module-field-region-tab[data-id="custom-grid-layouts-settings"]'),
                tabCustomGridLayoutsSettingsContent = UxCB.modalBody.find('.ux-cb-module-field-region-content[id="custom-grid-layouts-settings"]'),
                ajaxContentContainer = tabCustomGridLayoutsSettingsContent.find('.ux-cb-module-field-ajax-content'),
                layoutSource = btn.data('source'),
                layoutCatname = btn.data('catname'),
                layoutCurrentSource = UxCB.modalBody.find('[name="' + layoutSource + '"]'),
                layoutCurrentCatname = layoutCatname + '_' + layoutCurrentSource.val(),
                categorySource = UxCB.modalBody.find('[name="' + layoutCurrentCatname + '"]'),
                categoryTaxonomy = categorySource.data('taxonomy'),
                postID = $('#post_ID').val(),
                moduleUnique = UxCB.modal.attr('data-module-unique'),
                layoutImages = UxCB.modalBody.find('input[name="__ux_cb_module_masonry_grid_media_images"]').serializeArray();
            btn.addClass('disable');
            btn.text('Processing');
            $.post(ajaxurl, {
                'action': 'ux_cb_module_field_custom_grid_layouts_ajax',
                'security': ux_cb_security.custom_grid_layouts_nonce,
                'catID': categorySource.val(),
                'postID': postID,
                'taxonomy': categoryTaxonomy,
                'source': layoutCurrentSource.val(),
                'moduleUnique': moduleUnique,
                'images': layoutImages
            }).done(function (result) {
                var content = $('<div class="ux_cb_module_field_custom_grid_layouts_ajax"><span class="toggle-expand"></span>' + result + '</div>');
                ajaxContentContainer.html(content);
                tabCustomGridLayoutsSettingsTab.removeClass('hidden').trigger('click');
                var gridStackinAjax = ajaxContentContainer.find('.grid-stack'); 

                if (gridStackinAjax.length) {
                    var verticalMarginH = 0,
                        verticalMarginV = 0,
                        itemSpacingInputH = UxCB.modalBody.find('input#__ux_cb_module_masonry_grid_item_spacing_h_0'),
                        itemSpacingInputV = UxCB.modalBody.find('input#__ux_cb_module_masonry_grid_item_spacing_v_0'),
                        newlyLocation = UxCB.modalBody.find('select#__ux_cb_module_masonry_grid_newly_added_location'),
                        itemStyle = UxCB.modalBody.find('select#__ux_cb_module_masonry_grid_item_style');

                    if (itemSpacingInputH.length) verticalMarginH = Number(itemSpacingInputH.val());
                    if (itemSpacingInputV.length) verticalMarginV = Number(itemSpacingInputV.val());
                 
                    var cellHeight = UxCB.fnGridstackCellHeight(ajaxContentContainer, 0);
                    GridStack.init({
                        verticalMargin: 0,
                        column: UxCB.gridstackColumns,
                        cellHeight: cellHeight,
                        float: true,
                        resizable: {
                            handles: 'e, se, s, sw, w'
                        }
                    },gridStackinAjax)

                    if (itemStyle.length) itemStyle = itemStyle.val();
                    if (itemStyle ==='image-text') {
                      gridStackinAjax.addClass('image-text').removeClass('image');
                    } else {
                      gridStackinAjax.addClass('image').removeClass('image-text');
                    }

                    if (gridStackinAjax.find('.grid-stack-item-content').length) {
                      /*left&right spacing gridstack editing mdoe*/
                      content.find('.grid-stack').css({
                        '--itemSpaceHalf-h': verticalMarginH / 2 + 'px',
                        '--itemSpaceHalf-v': verticalMarginV / 2 + 'px'
                      });
                    }

                    var grid = gridStackinAjax[0].gridstack;

                    if (grid && ajaxContentContainer) {
                        UxCB.fnGridStackFloatClick(grid,ajaxContentContainer); 
                        UxCB.fnGridStackEditorExpand(content, grid);
                    }

                    if (content.find('> .grid-stack-item').length) {
                        var xBeginNumber = 0;
                        var yBeginNumber = 0;

                        content.find('> .grid-stack-item').each(function (ei, el) {
                            grid.addWidget(this, {x:0, y:0, width:6, height:6, autoPosition:true});
                            if (newlyLocation.val() == 'begin') {
                                grid.move($(this), xBeginNumber, yBeginNumber);

                                xBeginNumber = xBeginNumber + 6;
                                if (xBeginNumber >= 24) {
                                    xBeginNumber = 0;
                                    yBeginNumber = yBeginNumber + 6;
                                }

                            }
                        });
                    }

                    UxCB.fnModuleMasonryGridQuickCreating(ajaxContentContainer);
                }

                UxCB.modalSave.hide();

                if (ajaxContentContainer.find('.grid-stack').length) {
                    //UxCB.fnGridStackResize(ajaxContentContainer.find('.grid-stack'));
                }

                UxCB.modalBody.find('.ux-cb-module-field-region-tab:not([data-id="custom-grid-layouts-settings"])').on('click', function(){
                    ajaxContentContainer.html('');
                })
                btn.removeClass('disable');
                btn.text('Edit Your Portfolio Layout');
            });
        });
    }

    //function module field item save button
    UxCB.fnModuleFieldItemSaveButton = function (btn) {
        btn.on('click', function () {
            var itemParents = btn.parents('.ux-cb-module-fields-container'),
                tabSectionSettingsContent = itemParents.find('.ux-cb-module-field-region-content[id="item-settings"]'),
                tabGeneralSettingsTab = itemParents.find('.ux-cb-module-field-region-tab[data-id="general-settings"]'),
                tabAdvancedSettingsTab = itemParents.find('.ux-cb-module-field-region-tab[data-id="advanced-settings"]'),
                itemFields = tabSectionSettingsContent.find('[name]').serializeArray(),
                targetItems = btn.attr('data-target'),
                itemsContainer = itemParents.find(targetItems),
                moduleID = itemParents.find('[name="module_id"]').val();

            tabSectionSettingsContent.find('input[name]').each(function () {
                if ($(this).is('[type="number"]')) {
                    if ($(this).val() == '') {
                        $(this).val('0');
                    }
                }
            });
            itemFields = tabSectionSettingsContent.find('[name]').serializeArray();

            if (itemsContainer.length) {
                var itemsItem = itemsContainer.find('> li.active');

                if (moduleID == 'ux-cb-fonts-definition') {
                    var unique = itemsItem.find('[name="_ux_cb_module_fonts_items"]');
                    var itemUnique = '';

                    if (unique.length) {
                        itemUnique = unique.val();
                    }

                    if ($(this).hasClass('itemsAdd')) {
                        $(this).removeClass('itemsAdd');
                    }

                    itemFields = tabSectionSettingsContent.find('[name]:visible').serializeArray();
                    $.post(ajaxurl, {
                        'action': 'ux_cb_fonts_definition_save',
                        'security': ux_cb_security.fonts_definition_save_nonce,
                        'itemFields': itemFields,
                        'itemUnique': itemUnique
                    }).done(function (result) {
                        var itemText = tabSectionSettingsContent.find('[name="__ux_cb_module_fonts_style_name"]').val();
                        itemsItem.find('h6').text(itemText);
                        itemsItem.find('input[name="_ux_cb_module_fonts_items"]').val(result);
                        tabGeneralSettingsTab.trigger('click');
                    });
                }

                var newItemFields = [];
                $.each(itemFields, function (index, field) {
                    if (newItemFields[field['name']]) {
                        var pushArray = [];

                        if (newItemFields[field['name']].constructor === Array) {
                            pushArray = newItemFields[field['name']];
                        } else {
                            pushArray.push(newItemFields[field['name']]);
                        }
                        pushArray.push(field['value']);
                        newItemFields[field['name']] = pushArray;
                    } else {
                        newItemFields[field['name']] = field['value'];
                    }

                    var newValue = newItemFields[field['name']];
                    if (newValue.constructor === Array) {
                        newValue = newValue.join(',');
                    }

                    if (itemsItem.find('input[name="' + field['name'] + '"]').length) {
                        itemsItem.find('input[name="' + field['name'] + '"]').val(newValue);
                    }
                    if (itemsItem.find('textarea[name="' + UxCB.miniTextareaId + '"]').length) {
                        newValue = tinyMCE.get(UxCB.miniTextareaId).getContent();
                        itemsItem.find('textarea[name="' + UxCB.miniTextareaId + '"]').val(newValue)
                        UxCB.wpEditorRemove(UxCB.miniTextareaId);
                        UxCB.miniTextareaId = '';
                    }
                });

                switch (moduleID) {
                    case 'ux-cb-fonts-definition':
                        var itemText = itemsItem.find('[name="__ux_cb_module_fonts_style_name"]').val();
                        itemsItem.find('h6').text(itemText);
                        break;
                    case 'button':
                        var itemText = itemsItem.find('[name="__ux_cb_module_button_item_text"]').val();
                        itemsItem.find('h6').text(itemText);
                        break;
                    case 'social-media':
                        var itemText = itemsItem.find('[name="__ux_cb_module_social_media_item_name"]').val();
                        itemsItem.find('h6').text(itemText);
                        break; 
                    case 'contact-form':
                        var itemText = itemsItem.find('[name="__ux_cb_module_contact_form_item_text"]').val();
                        itemsItem.find('h6').text(itemText);
                        break;
                    case 'accordion':
                        var itemText = itemsItem.find('[name="__ux_cb_module_accordion_item_tit"]').val();
                        itemsItem.find('h6').text(itemText);
                        break;     
                }
            }

            if (moduleID != 'ux-cb-fonts-definition') {
                UxCB.modalSave.show();
                if (moduleID === 'group') {
                    tabAdvancedSettingsTab.trigger('click')
                } else {
                    tabGeneralSettingsTab.trigger('click');
                }
            }
            
        });
    }

    //function module field custom grid layout save button
    UxCB.fnModuleFieldCustomGridLayoutSaveButton = function (btn) {
        btn.on('click', function () {
            var tabGeneralSettingsTab = UxCB.modalBody.find('.ux-cb-module-field-region-tab[data-id="general-settings"]'),
                tabCustomGridLayoutsSettingsTab = UxCB.modalBody.find('.ux-cb-module-field-region-tab[data-id="custom-grid-layouts-settings"]'),
                tabCustomGridLayoutsSettingsContent = UxCB.modalBody.find('.ux-cb-module-field-region-content[id="custom-grid-layouts-settings"]'),
                ajaxContentContainer = tabCustomGridLayoutsSettingsContent.find('.ux-cb-module-field-ajax-content'),
                layoutSource = UxCB.modalBody.find('.ux-cb-module-field-custom-grid-layouts').data('source'),
                layoutCatname = UxCB.modalBody.find('.ux-cb-module-field-custom-grid-layouts').data('catname'),
                layoutCurrentSource = UxCB.modalBody.find('[name="' + layoutSource + '"]'),
                layoutCurrentCatname = layoutCatname + '_' + layoutCurrentSource.val(),
                categorySource = UxCB.modalBody.find('[name="' + layoutCurrentCatname + '"]'),
                categoryTaxonomy = categorySource.data('taxonomy'),
                postID = $('#post_ID').val(),
                moduleUnique = UxCB.modal.attr('data-module-unique'),
                saveText = btn.text(),
                savIngText = btn.data('saving'),
                savedText = btn.data('saved');
            btn.attr('disabled', 'disabled').text(savIngText);
            var thisLayoutMap = $.map(tabCustomGridLayoutsSettingsContent.find('.ux-cb-module-field-ajax-content .grid-stack > .grid-stack-item:visible'), function (el) {
                el = $(el);
                var node = el.data('_gridstack_node');
                var post_id = el.attr('data-postid');
                return {
                    x: node.x,
                    y: node.y,
                    width: node.width,
                    height: node.height,
                    post_id: post_id
                };
            });

            $.post(ajaxurl, {
                'action': 'ux_cb_module_field_custom_grid_layouts_save_ajax',
                'security': ux_cb_security.custom_grid_layouts_save_nonce,
                'layoutMap': thisLayoutMap,
                'catID': categorySource.val(),
                'postID': postID,
                'taxonomy': categoryTaxonomy,
                'moduleUnique': moduleUnique,
                'source': layoutCurrentSource.val()
            }).done(function (result) {
                result = UxCB.fnClearTrim(result);
                if (result == 'ok') {
                    ajaxContentContainer.html('');
                    UxCB.modalSave.show();
                    tabGeneralSettingsTab.trigger('click');
                }
                btn.removeAttr('disabled').text(savedText);
                btn.text(saveText);
            });
        });
    }

    //function module field grid stack resize
    UxCB.fnGridStackResize = function (gridStack) {
        var gridStackWidth = gridStack.width(),
            gridStackSpacingH = gridStack.data('spacingH') || 0,
            gridStackSpacingV = gridStack.data('spacingV') || 0,
            gridStackCol = gridStack.data('col') || UxCB.gridstackColumns,
            gridStackColWidth = (gridStackWidth + gridStackSpacingH) / gridStackCol,
            gridStackOffsetTop = gridStack.offset().top,
            gridOffsetTop = [];

        gridStack.find('.grid-stack-item').each(function () {
            var gs_x = Number($(this).attr('data-gs-x')),
                gs_y = Number($(this).attr('data-gs-y')),
                gs_width = Number($(this).attr('data-gs-width')),
                gs_height = Number($(this).attr('data-gs-height')),
                set_height = gridStackColWidth * gs_height,
                set_top = gridStackColWidth * gs_y,
                gs_content = $(this).find('.grid-stack-item-content'),
                gs_brick_content = $(this).find('.brick-content');

            $(this).css({
                width: gridStackColWidth * gs_width + 'px',
                height: set_height + 'px',
                left: gridStackColWidth * gs_x + 'px',
                top: set_top + 'px',
                marginLeft: '-' + gridStackSpacingH / 2 + 'px',
                marginRight: '-' + gridStackSpacingH / 2 + 'px',
                marginTop: '-' + gridStackSpacingV / 2 + 'px',
                marginBottom: '-' + gridStackSpacingV / 2 + 'px'
            });

            // gs_content.css({
            //     left: gridStackSpacingH * 0.5 + 'px',
            //     right: gridStackSpacingH * 0.5 + 'px',
            //     top: gridStackSpacingV * 0.5 + 'px',
            //     bottom: gridStackSpacingV * 0.5 + 'px'
            // });

            if (gs_content.height() > 0 && gs_content.width() > 0) {
                gs_brick_content.css('padding-top', (gs_content.height() / gs_content.width()) * 100 + '%');
            }

            gridOffsetTop.push(set_top + set_height);

        });

        var gridStackHeight = Math.max.apply(Math, gridOffsetTop);
        gridStack.height(gridStackHeight);

        gridStack.find('.grid-item-inside').each(function (index, element) {
            if (!$(this).hasClass('grid-show')) {
                $(this).addClass('grid-show');
            }

            var lazyload = $(this).find('.ux-lazyload-bgimg');
            var lazyload_bgimg = lazyload.data('bg');
            if (lazyload_bgimg) {
                lazyload.addClass('lazy-loaded').css('background-image', 'url("' + lazyload_bgimg + '")');
            }
        });
    }

    //function module field grid loaded
    UxCB.fnModuleFieldCustomGridLoaded = function (container) {
        container.find('.grid-item-inside').each(function (index, element) {
            if (!$(this).hasClass('grid-show')) {
                $(this).addClass('grid-show');
            }

            var lazyload = $(this).find('.ux-lazyload-img');
            var lazyload_img = lazyload.data('src');
            if (lazyload_img) {
                lazyload.addClass('lazy-loaded').attr('src', lazyload_img);
            }

            var lazyload = $(this).find('.ux-lazyload-bgimg');
            var lazyload_bgimg = lazyload.data('bg');
            if (lazyload_bgimg) {
                lazyload.addClass('lazy-loaded').css('background-image', 'url("' + lazyload_bgimg + '")');
            }
        });
    }

    //function module confirm
    UxCB.fnModuleConfirm = function (msg) {
        return confirm(msg);
    }

    UxCB.fnSnRemoveFormat = function ($editable) {
        $editable.find('span').each(function () {
            var spanHtml = $(this).html();
            $(this).after(spanHtml);
            $(this).remove();
            UxCB.fnSnRemoveFormat($editable);
        });
    }

    //page templates save as
    UxCB.fnPageTemplatesSaveAs = function (container, layout) {
        var layoutFieldName = container.find('[name=layout-field-name]'),
            html = UxCB.fnModuleShortcodeProcess(),
            moduleUniqueArray = UxCB.fnModuleUniqueArrayProcess(),
            postID = $('#post_ID').val();

        if (layoutFieldName.val() != '') {
            $.post(ajaxurl, {
                'action': 'ux_cb_page_template_save_as_ajax',
                'security': ux_cb_security.page_template_save_as_nonce,
                'postTitle': layoutFieldName.val(),
                'postID': postID,
                'moduleUniqueArray': moduleUniqueArray,
                'content': UxCB.fnHtmlEncode(html)
            }).done(function (result) {
                result = UxCB.fnClearTrim(result);
                if (result == 'ok') {
                    layout.removeClass('flip-y-translated').css('opacity', 0);
                    layoutFieldName.val('');
                }
            });
        }
    }

    //function module sortable
    UxCB.fnModuleSortable = function (container) {

        /*var items = '> .module';
        var connectWith = '.ux-cb-customize-preview-container, .sub-module-sortable';
        if(container.is('.ux-cb-customize-preview-container')){
            items = '> .bm-builder > .module';
            if(special){
                container = container.find('> .bm-builder');
                items = '> .module';
                connectWith = false;
            }else{
                items = '> .bm-builder > .no-droppable';
            }
        }*/

        container.sortable({
            items: '.module',
            // handle: '> .module-inside:not(.text-inside)',
            cancel: 'button:not(.move)',
            placeholder: 'ux-sortable-placeholder',
            connectWith: '.ux-cb-customize-preview-container, .sub-module-sortable',
            cursor: 'move',
            stop: function (event, ui) {
                container.find('.ux-sortable-placeholder-image').remove();
                ui.item.removeAttr('style');
            },
            update: function (event, ui) {
                UxCB.fnModuleRefreshSort();
                
                // Save state for undo/redo after drag sorting
                if (!ui.sender) { // Only save when sorting within same container (not when receiving from another)
                    setTimeout(function() {
                        UxCB.history.saveState();
                    }, 100);
                }
            },
            beforeStop: function (event, ui) {
               if (ui.item.parent().is('.module-content')) {
                    if (ui.item.hasClass('has-droppable')) {
                        container.find('.ux-sortable-placeholder-image').remove();
                        ui.item.removeAttr('style'); 
                        $(this).sortable('cancel');
                    }
                }
                container.find('.sub-module-sortable').css({'padding':''});
            },
            receive: function (event, ui) {
                if (ui.item.parent().is('.module-content')) {
                    var module = ui.item,
                        moduleCol = Number(module.attr('data-module-col')),
                        moduleShortcode = module.find('> .module-inside > .module-shortcode'),
                        moduleShortcodeHtml = moduleShortcode.html(),
                        moduleCocTip = module.find('> .module-inside > .module-border > .col-number'),
                        moduleParent = module.parents('.module'),
                        moduleParentWidth = moduleParent.attr('data-module-width'),
                        moduleParentCol = Number(moduleParent.attr('data-module-col'));

                    if (moduleCol > moduleParentCol || moduleCol == 0) {
                        module.removeClass('col-' + moduleCol).addClass('col-' + moduleParentCol);
                        module.attr({
                            'data-module-width': moduleParentWidth,
                            'data-module-col': moduleParentCol
                        });
                        moduleShortcode.html(moduleShortcodeHtml.replace(/col=\"([^\"]*)\"/, 'col="' + moduleParentCol + '"'));
                        moduleCocTip.html(moduleParentCol + '/12');
                    }
                }
                ui.item.removeAttr('style');
                
                // Save state for undo/redo when receiving from another container
                setTimeout(function() {
                    UxCB.history.saveState();
                }, 100);
            },
            change: function (event, ui) {
                if (ui.placeholder.parent().is('.module-content')) {
                    ui.placeholder.parent().parent().find('.module-border').css('visibility', 'visible');
                }
            },
            start: function (event, ui) {
                var moduleID = ui.item.data('module-id'),
                    moduleSelector = UxCB.pageCustomizeModuleSelector.find('button[data-module-id="' + moduleID + '"]');
                container.find('.sub-module-sortable').css({'padding':'30px 0'});
                ui.item.css('visibility', 'hidden');
                if (moduleSelector.length) {
                    container.append('<div class="ux-sortable-placeholder-image"></div>');
                    container.find('.ux-sortable-placeholder-image').css('background-image', moduleSelector.css('background-image'));
                }
            },
            sort: function (event, ui) {
                var containerScrollTop = UxCB.pageCustomizePreviewContainer.scrollTop(),
                    eventPageX = event.pageX,
                    eventPageY = containerScrollTop + event.pageY;

                container.find('.ux-sortable-placeholder-image').css({
                    'left': eventPageX + 'px',
                    'top': eventPageY + 'px'
                });
            }
        });
        // container.disableSelection();
    }

    //function module hover
    UxCB.fnModuleHover = function (module) {
        var moduleContent = module.find('> .module-inside > .module-content'),
            moduleBorder = module.find('> .module-inside > .module-border'),
            moduleID = module.attr('data-module-id');

        if (moduleContent.is('.sub-module-sortable')) {
            module.on('mouseenter', function () {
                moduleBorder.css('visibility', 'visible');
                module.find('.module > .module-inside > .module-border').css('visibility', 'hidden');
            }).on('mouseleave', function () {
                moduleBorder.css('visibility', 'hidden');
                module.find('.module > .module-inside > .module-border').css('visibility', 'hidden');
            });
        } else {
            module.on('mouseenter', function () {
                //moduleContent.css({'z-index': 10, 'pointer-events': 'all'});
                moduleBorder.css('visibility', 'visible');
                module.parents('.module').find('> .module-inside > .module-border').css('visibility', 'hidden');
            }).on('mouseleave', function () {
                //moduleContent.removeAttr('style');
                moduleBorder.css('visibility', 'hidden');
                module.parents('.module').find('> .module-inside > .module-border').css('visibility', 'visible');
            });
        }

        module.mouseleave(function () {
            module.find('button[class*="spacer"]').addClass('hidden');
            module.find('.spacer-top-bottom').removeClass('hidden');
            module.find('.module-edit-tools').addClass('show-tools-default');
            // module.find('.module-edit-tools').css({'transform': ''})
            //module.find('.text-info').addClass('hidden');
        });

        switch (moduleID) {
            case 'text-no':
                moduleContent.find('.text_block_centered > *').on('mouseenter', function () {
                    $(this).addClass('ux-cb-text-inline-editor');
                }).on('mouseleave', function () {
                    $(this).removeClass('ux-cb-text-inline-editor');
                }).on('click', function () {

                    if (module.parent().is('.bm-builder')) {
                        UxCB.pageCustomizePreviewContainer.enableSelection();
                    }
                });
                break;
        }

    }

    //function module shortcode process
    UxCB.fnModuleShortcodeProcess = function () {
        var html = '',
            mods = UxCB.pageCustomizePreviewContainer.find('.bm-builder > .module');

        if (mods.length) {
            html += '[ux_cb_wrap]';
            mods.each(function () {
                var module = $(this),
                    moduleContent = module.find('> .module-inside > .module-content'),
                    modShotcodeWrap = module.find('> .module-inside > .module-shortcode'),
                    moduleShortcode = modShotcodeWrap.html(),
                    moduleID = module.attr('data-module-id'),
                    moduleUnique = module.attr('data-module-unique'),
                    moduleCol = module.attr('data-module-col');

                if (moduleID == 'group') {
                    var groupShortcode = '[ux_cb_group unique="' + moduleUnique + '" col="' + moduleCol + '"]';
                    html += '[ux_cb_group unique="' + moduleUnique + '" col="' + moduleCol + '"]';
                    moduleContent.find('> .module').each(function () {
                        var subModule = $(this);
                        var subModuleShortcode = subModule.find('> .module-inside > .module-shortcode').html();
                        groupShortcode += subModuleShortcode;
                        html += subModuleShortcode;
                    });
                    groupShortcode += '[/ux_cb_group]';
                    html += '[/ux_cb_group]';
                    modShotcodeWrap.html(groupShortcode);
                } else {
                    html += moduleShortcode;
                }
            });
            html += '[/ux_cb_wrap]';
        }
        return html;
    }

    //function module unique array process
    UxCB.fnModuleUniqueArrayProcess = function () {
        var moduleUniqueArray = [];

        if (UxCB.pageCustomizePreviewContainer.find('.module').length) {
            UxCB.pageCustomizePreviewContainer.find('.module').each(function () {
                var module = $(this);
                var moduleUnique = module.attr('data-module-unique');

                moduleUniqueArray.push(moduleUnique);
            });
        }
        return moduleUniqueArray;
    }

    //fn mod attr
    UxCB.fnModAttr = function (m) {
        var mod = [];

        mod.m = m,
            mod.id = m.data('module-id'),
            mod.unique = m.data('module-unique'),
            mod.inside = m.find('> .module-inside'),
            mod.tool = m.find('> .module-inside > .module-edit-tools'),
            mod.toolBtn = m.find('> .module-inside > .module-edit-tools > button'),
            mod.content = m.find('> .module-inside > .module-content'),
            mod.border = m.find('> .module-inside > .module-border'),
            mod.info = m.find('> .module-inside > .module-border > .text-info'),

            uxMods[mod.unique] = mod;

        return mod;
    }

    //fn set mod
    UxCB.fnSetMod = function (m) {
        /**
         m = module, mID = module_id, mC = moduleContent, mB = moduleBorder, mTI = moduleTextInfo, mCM = moduleContainerMasonry, mML = moduleMasonryList;
         
         mET = moduleEditTools;
         mET_bS = moduleEditTools->button(s);
        **/

        var mID = m.data('module-id'),
            mC = m.find('> .module-inside > .module-content'),
            mB = m.find('> .module-inside > .module-border'),
            mTI = m.find('> .module-inside > .module-border > .text-info'),
            mET = m.find('> .module-inside > .module-edit-tools'),
            mET_bS = mET.find('> button');

        if (!m.hasClass('m-rendered')) {
            //module hover
            if (mC.is('.sub-module-sortable')) {
                m.on('mouseenter', function () {
                    mB.css('visibility', 'visible');
                    m.find('.module > .module-inside > .module-border').css('visibility', 'hidden');
                }).on('mouseleave', function () {
                    mB.css('visibility', 'hidden');
                    m.find('.module > .module-inside > .module-border').css('visibility', 'hidden');
                });
            } else {
                m.on('mouseenter', function () {
                    mB.css('visibility', 'visible');
                    m.parents('.module').find('> .module-inside > .module-border').css('visibility', 'hidden');
                }).on('mouseleave', function () {
                    mB.css('visibility', 'hidden');
                    m.parents('.module').find('> .module-inside > .module-border').css('visibility', 'visible');
                });
            }

            m.mouseleave(function () {
                m.find('button[class*="spacer"]').addClass('hidden');
                m.find('.spacer-top-bottom').removeClass('hidden');
                m.find('.module-edit-tools').addClass('show-tools-default');
            });

            mET_bS.each(function () {
                var b = $(this);

                b.on('mouseenter', function () {
                    mTI.addClass('hidden');
                });

                if (b.hasClass('increase')) {
                    UxCB.fnModEditToolCrease(b, 'in');
                }
                if (b.hasClass('decrease')) {
                    UxCB.fnModEditToolCrease(b, 'de');
                }
                // if (b.hasClass('offset-left-right')) {
                //     UxCB.fnModEditToolOffset(b, m, 'left-right');
                // }
                if (b.hasClass('offset-left')) {
                    UxCB.fnModEditToolOffset(b, m, 'left');
                }
                if (b.hasClass('offset-right')) {
                    UxCB.fnModEditToolOffset(b, m, 'right');
                }
                if (b.hasClass('spacer-top-bottom')) {
                    UxCB.fnModEditToolSpacer(b, m, 'top-bottom');
                }
                if (b.hasClass('increase-spacer-bottom')) {
                    UxCB.fnModEditToolSpacer(b, m, 'in-bottom');
                }
                if (b.hasClass('decrease-spacer-bottom')) {
                    UxCB.fnModEditToolSpacer(b, m, 'de-bottom');
                }
                if (b.hasClass('increase-spacer-top')) {
                    UxCB.fnModEditToolSpacer(b, m, 'in-top');
                }
                if (b.hasClass('decrease-spacer-top')) {
                    UxCB.fnModEditToolSpacer(b, m, 'de-top');
                }
                if (b.hasClass('move-up')) {
                    UxCB.fnModEditToolMove(b, 'up');
                }
                if (b.hasClass('move-down')) {
                    UxCB.fnModEditToolMove(b, 'down');
                }
                if (b.hasClass('edit')) {
                    UxCB.fnModEditToolEdit(b);
                }
                if (b.hasClass('group-save-layout')) {
                    UxCB.fnModEditToolSaveLayouts(b);
                }
                if (b.hasClass('clone')) {
                    UxCB.fnModEditToolClone(b, m);
                }
                if (b.hasClass('trash')) {
                    UxCB.fnModEditToolTrash(b);
                }
                if (b.hasClass('add-module')) {
                    UxCB.fnModEditToolAddMod(b);
                }
                if (b.hasClass('move-out-from-group')) {
                    if (m.parent().is('.module-content')) {
                        b.removeClass('hidden');
                    } else {
                        b.addClass('hidden');
                    }
                    UxCB.fnModEditToolMoveOutGroup(b, m);
                }
                if (b.hasClass('show-more')) {
                    UxCB.fnModEditToolShowMore(b);
                }
            });

            //callback function
            switch (mID) {
                case 'masonry-grid':
                    if (m.find('.grid-stack').length) {
                        UxCB.fnGridStackResize(m.find('.grid-stack'));
                    }
                    break;

                case 'grid':
                    UxCB.fnModuleFieldCustomGridLoaded(mC);
                    var mCM = m.find('.container-masonry'),
                        mML = mCM.find('.masonry-list'),
                        layoutMode = 'fitRows';

                    if (mML.hasClass('masonry-auto') || mML.hasClass('metro-list')) layoutMode = 'packery';
                    if (mML.hasClass('metro-list')) UxCB.fnIsotopeMetro(mCM, mCM.find('.grid-item'));
                    var isotope = mML.isotope({
                        itemSelector: '.grid-item',
                        layoutMode: 'fitRows',
                        stagger: 40,
                        hiddenStyle: {
                            opacity: 0
                        },
                        visibleStyle: {
                            opacity: 1
                        }
                    });
                     
                    break;
            }

            //set sign
            m.addClass('m-rendered');
        }

        //uxMods
    }

    //fn remove template
    UxCB.fnRemoveTpl = function (btn, modal) {
        var removeBtn = btn,
            thisParent = btn.parent(),
            thisDataID = thisParent.data('id');

        removeBtn.on('click', function () {
            var confirm = UxCB.fnModuleConfirm('Are you sure you want to remove the current layout?');

            if (confirm == true) {
                $.post(ajaxurl, {
                    'action': 'ux_cb_remove_layout_ajax',
                    'security': ux_cb_security.page_remove_layout_nonce,
                    'dirUq': thisDataID,
                    'tplCat': 'user'
                }).done(function (rs) {
                    if (rs == 'ok') {
                        thisParent.remove();

                        var tplLayouts = $('script#tmpl-insert-layouts'),
                            tplLayoutsHtml = tplLayouts.html(),
                            tplLayoutsEL = $('<div>' + tplLayoutsHtml + '</div>'),
                            currSect = tplLayoutsEL.find('div.module-layout-section[data-id="user"]');

                        currSect.find('li[data-id="' + thisDataID + '"]').remove();
                        tplLayouts.html(tplLayoutsEL.html());
                    }
                });
            }
        });
    }


    //fn insert template
    UxCB.fnInsTpl = function (btn, modal) {
        var insBtn = btn,

            sect = insBtn.parents('.module-layout-section'),
            tplCat = sect.attr('data-id'),
            item = insBtn.parent().parent(),
            dirUq = item.attr('data-id'),
            compBtn = item.find('.insert-completed'),
            insTplBtn = modal.$el.find('button.insert-template'),
            postID = $('#post_ID').val();

        insBtn.on('click', function () {
            insTplBtn.attr('disabled', 'disabled');
            insBtn.text('Processing...');
            if (!insBtn.hasClass('insert-shown')) {
                insBtn.addClass('insert-shown');
            }

            $.post(ajaxurl, {
                'action': 'ux_cb_ins_layout_ajax',
                'security': ux_cb_security.page_ins_layout_nonce,
                'dirUq': dirUq,
                'tplCat': tplCat,
                'postID': postID
            }).done(function (rs) {
                if (!UxCB.pageCustomizePreviewContainer.find('.bm-builder').length) {
                    UxCB.pageCustomizePreviewContainer.append('<div class="bm-builder"></div>');
                }
                UxCB.pageCustomizePreview.addClass('has-content');
                UxCB.pageCustomizeModuleSelector.removeClass('fadein on cross-click').removeAttr('style');
                UxCB.pageCustomizeModuleSelector.find('h1').removeClass('fadein');

                if (rs != 'error') {
                    var content = $('<div class="ins-mod-layout">' + rs + '</div>');

                    content.find('.module').each(function () {
                        $(this).addClass('m-ins-mod');
                    });

                    if (UxCB.pageCustomizePreviewContainer.find('.bm-builder').length) {
                        content.find('> .module').each(function () {
                            UxCB.pageCustomizePreviewContainer.find('.bm-builder').append($(this));
                        });
                    }

                    if (UxCB.pageCustomizePreviewContainer.find('.module').length) {
                        UxCB.pageCustomizePreviewContainer.find('.module').each(function () {
                            var module = $(this),
                                moduleUnique = module.data('module-unique'),
                                moduleID = module.attr('data-module-id');
                            if (module.hasClass('m-ins-mod')) {
                                UxCB.fnSetMod(module);
                            }
                            UxCB.existingModules.push(Number(moduleUnique));
                            var embed = module.find('.single-image-embed');
                            if (embed.length) {
                                UxCB.fnModuleSingleImageEmbed(embed);
                            }
                            UxCB.fnDoubleClick(module, 'insert-template');
                            if (moduleID === 'text') UxCB.quickTinymcePreviewMode(module, module.find('.text_block_centered'));
                            UxCB.fnIsModToolsOverlap(module);
                        });
                    }

                    UxCB.fnModuleRefreshSort();

                    compBtn.removeClass('hidden');
                    setTimeout(function () {
                        compBtn.addClass('hidden');
                        insBtn.text('Insert');
                        insTplBtn.removeAttr('disabled');
                        if (insBtn.hasClass('insert-shown')) {
                            insBtn.removeClass('insert-shown');
                        }
                    }, 5000);

                }
            });
        });
    }

    //fn clear trim
    UxCB.fnClearTrim = function (s) {
        s = s.replace(/<\/?.+?>/g, "");
        s = s.replace(/[\r\n]/g, "");
        s = s.replace(/^\s*/g, "");
        s = s.replace(/\s*$/g, "");
        s = s.replace(/(^\s*)|(\s*$)/g, "");

        return s;
    }

    //fn nbsp to space
    UxCB.fnNbsp2Space = function (str) {
        var arrEntities = {
            'nbsp': ' '
        };
        return str.replace(/&(nbsp);/ig, function (all, t) {
            return arrEntities[t]
        })
    }

    //document ready
    UxCB.doc.ready(function () {

        // Initialize History Manager
        UxCB.history.init();

        //Fonts Management interface
        if (UxCB.pluginPage.length) {
            UxCB.fnLoadFontsManagementContainer();
        }

        //Fonts Management save
        if (UxCB.fontsPluginPageSave.length) {
            UxCB.fnFontsManagementSave();
        }

        //Post type slug save
        if (UxCB.slugsPluginPageSave.length) {
            UxCB.fnPostTypeSlugSave();
        }

        //page options button
        if (UxCB.pageOptionsButton.length) {
            UxCB.pageOptionsButton.on('click', function () {
                UxCB.html.addClass('ux-page-show-preview');
                UxCB.fnLoadPreviewContainer();
            });
        }

        //function save style
        UxCB.fnHandleSaving = function(btn, saveSpinner, builder, b) {
          btn.removeClass('saving'); 
          saveSpinner.hide(); 
          builder.css('opacity', '1').css('pointer-events', 'auto');
          if (b == 'preview') {
            $('#post-preview').trigger('click');

            if (UxCB.blockEditor.length) {
              window.open(UxCB.previewURL, '_blank').focus();
            }
          }
        }

        //page customize button
        if (UxCB.pageCustomizeTools.length) {
            var modal = new wp.media.view.Modal({
                controller: {
                    trigger: function () {}
                }
            });
            modal.$el.addClass('ux-cb-media-modal-layout');

            modal.on('open', function (event) {
                modal.$el.addClass('opened');

                if (UxCB.modalClickedOpenerEl == 'ux-cb-page-options-quick-guide') {
                  let quickGuideVideo = modal.$el.find('video');
                  quickGuideVideo.attr('src', quickGuideVideo.attr('data-src')); 
                }

                if (UxCB.modalClickedOpenerEl == 'ux-cb-page-options-insert-layouts') {
                    var tplLayouts = $('script#tmpl-insert-layouts'),
                        tplLayoutsHtml = tplLayouts.html();

                    modal.$el.find('.media-modal-content').html(tplLayoutsHtml);
                }

                var itemTabs = modal.$el.find('.module-layout-sidebar li[data-id]'),
                    sections = modal.$el.find('.module-layout-section');

                itemTabs.each(function () {
                    $(this).on('click', function () {
                        var itemTab = $(this),
                            itemID = itemTab.attr('data-id'),
                            section = modal.$el.find('.module-layout-section[data-id="' + itemID + '"]');
                        itemTabs.removeClass('active');
                        itemTab.addClass('active');
                        sections.removeClass('active');
                        section.addClass('active');
                    });
                });

                var modalTitle = modal.$el.find('.module-layout-title');
                modalTitle.dblclick(function () {
                    var templateCategory = modal.$el.find('select[name="module-template-category"]');
                    templateCategory.css('display', 'block');
                    templateCategory.find('option').removeAttr('disabled');
                });

                var saveBtn = modal.$el.find('button.save-layout');
                saveBtn.on('click', function () {
                    var savedLocally = modal.$el.find('input[name="saved-locally"]'),
                        templateCategory = modal.$el.find('select[name="module-template-category"]'),
                        templateName = modal.$el.find('input[name="module-template-name"]'),
                        uploadScreenshot = modal.$el.find('button[name="upload-screenshot"]'),
                        saveGroup = $(this).attr('data-save-group'),
                        shortcodeHtml = UxCB.fnModuleShortcodeProcess();

                    var moduleArray = [];
                    var modules = UxCB.pageCustomizePreviewContainer.find('.bm-builder > .module');

                    if ($(this).attr('data-save-group')) {
                        var groupUnique = $(this).attr('data-save-group'),
                            modules = UxCB.pageCustomizePreviewContainer.find('.bm-builder > .module-id-' + groupUnique);
                        shortcodeHtml = modules.find('> .module-inside > .module-shortcode').html();
                        shortcodeHtml = '[ux_cb_wrap]' + shortcodeHtml + '[/ux_cb_wrap]';
                    }

                    if (modules.length) {
                        modules.each(function () {
                            var module = $(this),
                                moduleUnique = module.attr('data-module-unique'),
                                moduleCol = module.attr('data-module-col'),
                                moduleContent = module.find('> .module-inside > .module-content'),
                                moduleID = module.attr('data-module-id');

                            if (moduleID == 'group') {
                                var groupModuleUniqueArray = [];
                                moduleContent.find('> .module').each(function () {
                                    var subModule = $(this),
                                        subModuleUnique = subModule.attr('data-module-unique'),
                                        subModuleCol = subModule.attr('data-module-col');

                                    groupModuleUniqueArray.push({
                                        'unique': subModuleUnique,
                                        'col': subModuleCol
                                    });
                                });
                                //moduleUniqueArray[moduleUnique] = groupModuleUniqueArray;
                                moduleArray.push({
                                    'unique': moduleUnique,
                                    'col': moduleCol,
                                    'items': groupModuleUniqueArray
                                });
                            } else {
                                moduleArray.push({
                                    'unique': moduleUnique,
                                    'col': moduleCol
                                });
                            }
                        });
                    }

                    $.post(ajaxurl, {
                        'action': 'ux_cb_page_customize_save_layout_ajax',
                        'security': ux_cb_security.page_customize_save_layout_nonce,
                        'moduleArray': moduleArray,
                        'templateName': templateName.val(),
                        'templateCategory': templateCategory.val(),
                        'uploadScreenshot': uploadScreenshot.attr('data-url'),
                        'shortcodeHtml': shortcodeHtml
                    }).done(function (result) {
                        modal.$el.find('button.media-modal-close').trigger('click');
                        if (result != 'false') {
                            var tplCat = templateCategory.val(),
                                tplLayouts = $('script#tmpl-insert-layouts'),
                                tplLayoutsHtml = tplLayouts.html(),
                                tplLayoutsEL = $('<div>' + tplLayoutsHtml + '</div>'),
                                currSect = tplLayoutsEL.find('div.module-layout-section[data-id="' + tplCat + '"]'),
                                currSectNewItem = currSect.find('li:last').clone();

                            currSectNewItem.attr('data-id', result);
                            currSectNewItem.find('img').attr('src', uploadScreenshot.attr('data-url'));
                            currSectNewItem.find('.item-name').text(templateName.val());
                            currSect.find('> ul').append(currSectNewItem);

                            tplLayouts.html(tplLayoutsEL.html());
                        }
                    });
                });

                var uploadScreenshot = modal.$el.find('button[name="upload-screenshot"]');
                uploadScreenshot.on('click', function () {
                    var frame = wp.media({
                        multiple: false,
                        library: {
                            type: ['image/jpeg', 'image/png']
                        }
                    });

                    frame.on('select', function () {
                        var first = frame.state().get('selection').first().toJSON();

                        uploadScreenshot.attr('data-url', first['url']);
                        uploadScreenshot.next('img').remove();
                        uploadScreenshot.after('<img src="' + first['url'] + '" />');
                    });

                    frame.open();
                });

                var insertTemplateBtn = modal.$el.find('button.insert-template');
                insertTemplateBtn.each(function () {
                    UxCB.fnInsTpl($(this), modal);
                });

                var removeTemplateBtn = modal.$el.find('button.remove-template');
                removeTemplateBtn.each(function () {
                    UxCB.fnRemoveTpl($(this), modal);
                });

            }).on('close', function () {
                modal.$el.removeClass('opened save-layouts insert-layouts quick-guide');
                modal.$el.find('button.save-layout').removeAttr('data-save-group');
                modal.$el.find('video').removeAttr('src');
                UxCB.modalClickedOpenerEl = '';
            });

            UxCB.pageCustomizeTools.find('button').each(function () {
                var btn = $(this);
                var btnID = btn.attr('id');

                btn.on('click', function (a, b) {
                    switch (btnID) {
                        case 'ux-cb-page-options-close':
                                UxCB.pageCustomizePreviewContainer.find('.text_block_centered').each(function(){
                                UxCB.wpEditorRemove($(this).attr('id'));
                            })
                            UxCB.html.removeClass('ux-page-show-preview');
                            UxCB.pageCustomizePreview.find('> .ux-cb-module-loading').removeClass('hidden');
                            UxCB.pageCustomizeModuleSelector.removeClass('fadein').removeClass('on');
                            UxCB.pageCustomizeModuleSelector.find('h1').removeClass('fadein');
                            UxCB.pageCustomizePreviewContainer.html('');
                   
                            break;

                        case 'ux-cb-page-options-expand':

                            if (!UxCB.pageFullOverlay.hasClass('ux-cb-customize-tools-hide')) {
                                UxCB.pageFullOverlay.addClass('ux-cb-customize-tools-hide');
                            } else {
                                UxCB.pageFullOverlay.removeClass('ux-cb-customize-tools-hide');
                            }

                            setTimeout(function () {
                                UxCB.fnGridStackResize($('.grid-stack'));
                            }, 200);

                            break;

                        case 'ux-cb-page-options-save':
                            var textSave = btn.data('save'),
                                textSaving = btn.data('saving'),
                                textSaved = btn.data('saved'),
                                html = UxCB.fnModuleShortcodeProcess(),
                                moduleUniqueArray = UxCB.fnModuleUniqueArrayProcess(),
                                postID = $('#post_ID').val(),
                                saveSpinner = btn.find('.save-spinner'),
                                saveOverlay = UxCB.pageCustomizeTools.find('.save-overlay'),
                                editorName = 'classic-editor',
                                bm_builder = $('.bm-builder'),
                                saveFlag = true;

                            if (!btn.hasClass('saving')) {
                                // Only show loading UI when not triggered by autosave timer
                                if (b !== 'autosave') {
                                    btn.addClass('saving');
                                    saveSpinner.show();
                                    bm_builder.css('opacity', '.2').css('pointer-events', 'none');
                                }
                                UxCB.pageContentTextarea.val(html);

                                if (UxCB.blockEditor.length) {
                                    var textareaContent = $('#ux-cb-page-customize-textarea-content');
                                    editorName = 'block-editor';
                                    // Get original content before updating
                                    var prevHtml = textareaContent.text();
                                    textareaContent.text(html);
                                    // Compare original content with new content
                                    if (prevHtml !== html) {
                                        // Content changed, will save
                                    } else {
                                        saveFlag = false;
                                    }
                                    //run rankmath after saving
                                    if (window.rankMathEditor) rankMathEditor.refresh( 'content' );
                                    //If is new, save post. Or nothing happen when click preview 
                                    if (wp.data.select('core/editor').getCurrentPost().status === 'auto-draft') {
                                      var postTitle = wp.data.select('core/editor').getEditedPostAttribute('title');
                                      if (!postTitle) {
                                        wp.data.dispatch('core/editor').editPost({
                                          title: 'BM Content Builder #' + $('#post_ID').val()
                                        });
                                      }
                                      wp.data.dispatch('core/editor').savePost();
                                    }
                                }
                                if (saveFlag) {
                                    $('#content-html').trigger('click');
                                  setTimeout(function () {
                                      console.log('Save Processing')
                                      $.post(ajaxurl, {
                                          'action': 'ux_cb_page_options_save',
                                          'security': ux_cb_security.page_options_save_nonce,
                                          'moduleUniqueArray': moduleUniqueArray,
                                          'postID': postID,
                                          'content': UxCB.fnHtmlEncode(html),
                                          'editorName': editorName
                                          }).done(function (result) {
                                          result = UxCB.fnClearTrim(result);
                                          if (result == 'ok' || html == '') {
                                              UxCB.fnHandleSaving(btn, saveSpinner, bm_builder, b);
                                              
                                              $.post(ajaxurl, {
                                                  'action': 'ux_cb_page_options_save_after',
                                                  'security': ux_cb_security.page_options_after_save_nonce,
                                                  'postID': postID,
                                                  'editorName': editorName
                                              }).done(function (result) {
                                                  result = UxCB.fnClearTrim(result);
                                                  if (result == 'ok') {
                                                      wp.data.dispatch('core/editor').resetBlocks([]);
                                                  }
                                              });
                                              
                                              // Save revision only when content has changed
                                              var autoSaveEnabled = (typeof uxCbAutoSaveEnabled !== 'undefined' && uxCbAutoSaveEnabled);
                                              if (autoSaveEnabled) {
                                                  var isAutosave = (b === 'autosave') ? '1' : '0';
                                                  $.post(ajaxurl, {
                                                      'action': 'ux_cb_save_history_revision',
                                                      'security': ux_cb_security.auto_save_revision_nonce,
                                                      'postID': postID,
                                                      'content': UxCB.fnHtmlEncode(html),
                                                      'moduleUniqueArray': moduleUniqueArray,
                                                      'autosave': isAutosave
                                                  }).done(function(revResult) {
                                                      if (revResult.success) {
                                                          console.log('Revision saved, autosave=' + isAutosave);
                                                          if ($('.ux-cb-revisions-panel').hasClass('open')) {
                                                              UxCB.autoSaveRevisions.loadRevisions();
                                                          }
                                                      }
                                                  });
                                              }
                                          }
                                      });
                                  }, 200);
                                } else {
                                  setTimeout(function(){ 
                                    UxCB.fnHandleSaving(btn, saveSpinner, bm_builder, b);
                                  },250)
                                }
                            }

                            break;

                        case 'ux-cb-page-options-preview':
                            UxCB.pageCustomizeTools.find('button#ux-cb-page-options-save').trigger('click', 'preview');
                            break;

                        case 'ux-cb-page-options-add-module':
                            UxCB.pageCustomizeModuleSelector.find('button').removeAttr('style');
                            UxCB.pageCustomizeModuleSelector.css('z-index', 999).addClass('fadein cross-click');
                            setTimeout(function () {
                                UxCB.pageCustomizeModuleSelector.addClass('on');
                            }, 500);
                            setTimeout(function () {
                                UxCB.pageCustomizeModuleSelector.find('h1').addClass('fadein');
                            }, 1000);
                            UxCB.addModulePrototype = false;
                            break;

                        case 'ux-cb-page-options-save-layouts':
                            var ModalContentView = wp.Backbone.View.extend({
                                template: wp.template('save-layouts')
                            });

                            modal.content(new ModalContentView());
                            modal.open();
                            modal.$el.addClass('save-layouts');

                            if (b) {
                                modal.$el.find('button.save-layout').attr('data-save-group', b);
                            }
                            break;

                        case 'ux-cb-page-options-insert-layouts':
                            var ModalContentView = wp.Backbone.View.extend({
                                template: wp.template('insert-layouts')
                            });

                            UxCB.modalClickedOpenerEl = 'ux-cb-page-options-insert-layouts';
                            modal.open();

                            break;

                        case 'ux-cb-page-options-quick-guide':
                            var ModalContentView = wp.Backbone.View.extend({
                                template: wp.template('quick-guide')
                            });

                            modal.content(new ModalContentView());
                            UxCB.modalClickedOpenerEl = 'ux-cb-page-options-quick-guide';
                            modal.open();
                            modal.$el.addClass('quick-guide');

                            break;

                        case 'ux-cb-page-customize-tools-setting':
                            if (!UxCB.pageFullOverlay.hasClass('show-float-sidebar')) {
                                UxCB.pageFullOverlay.addClass('show-float-sidebar');
                            } else {
                                UxCB.pageFullOverlay.removeClass('show-float-sidebar');
                            }
                            break;

                        case 'ux-cb-page-options-undo':
                            UxCB.history.undo();
                            break;

                        case 'ux-cb-page-options-redo':
                            UxCB.history.redo();
                            break;

                        default:
                            if (btn.hasClass('ux-cb-button')) {
                                UxCB.pageCustomizeSidebar.find('> [id]').addClass('hidden');
                                UxCB.pageCustomizeSidebar.find('> #' + btnID).removeClass('hidden');

                                UxCB.pageCustomizeTools.find('button.ux-cb-button').removeClass('active');
                                btn.addClass('active');
                            }

                            break;
                    }
                    return false;
                });
            });
        }

        //page customize module selector button
        if (UxCB.pageCustomizeModuleSelector.length) {
            UxCB.pageCustomizeModuleSelector.find('button').each(function () {
                var btn = $(this);

                UxCB.fnModuleSelectorButton(btn);
            });
        }

        //Click Module Modal Close button
        if (UxCB.modalClose.length) {
            UxCB.modalClose.on('click', function () {
                const modalCon = UxCB.modal.find('.ux-cb-module-fields-container')

                if (UxCB.modal.find('.wp-editor-container').length) {
                    // $('.mce-panel[id^="mceu_"]').remove();
                    UxCB.wpEditorRemove(UxCB.modal.find('.regular-textarea').attr('id'));
                }
                if (UxCB.miniTextareaId) {
                    UxCB.wpEditorRemove(UxCB.miniTextareaId);
                    UxCB.miniTextareaId = '';
                }

                UxCB.modal.removeClass('ux-fade');
                UxCB.modal.removeAttr('data-modulename');
                UxCB.modalTitle.html('');
                UxCB.modal.removeAttr('data-module-unique');
                UxCB.modal.find('#__ux_cb_module_top_padding, #__ux_cb_module_top_padding_mobile, #__ux_cb_module_bottom_padding, #__ux_cb_module_bottom_padding_mobile, #__ux_cb_module_top_padding_tablet, #__ux_cb_module_bottom_padding_tablet').val('');

                UxCB.pageCustomizeTemplates.append(UxCB.pageCustomizeTemplatesEditor);

                if (modalCon.length) {
                    modalCon.remove();
                }

                if (UxCB.modalSave.is(':hidden')) {
                    UxCB.modalSave.show();
                }

                //unbind events on top/bottom spacing inputs
                UxCB.modal.find('.padding-row').each(function(){
                    const row = $(this)
                    row.find('.col-two').each(function() {
                        const col = $(this)
                        col.find('.ico-desktop').unbind('input propertychange')
                        col.unbind('click');
                    })
                    row.find('.inputs-lock').each(function(){
                        $(this).unbind('click')
                    })

                })

                //abort ajax if it is not done - modal showing request before modal closed
                if (UxCB.modalShowingRequest && UxCB.modalShowingRequest.readyState !==0) UxCB.modalShowingRequest.abort();
            });
        }
        //page customize modal save
        if (UxCB.modalSave.length) {
            UxCB.fnModuleSave();
        }

        //page module sortable init
        if (UxCB.pageCustomizePreviewContainer.length) {
            UxCB.fnModuleSortable(UxCB.pageCustomizePreviewContainer);
            /*UxCB.pageCustomizePreviewContainer.sortable({
                items: '.module',
                placeholder: "ux-sortable-placeholder",
                connectWith: '.ux-cb-customize-preview-container, .sub-module-sortable',
                update: function(){
                    UxCB.fnModuleRefreshSort();
                },
                receive: function(){
                }
            });
            UxCB.pageCustomizePreviewContainer.disableSelection();*/
        }

        //page module init
        if (UxCB.module.length) {
            UxCB.module.each(function () {
                var module = $(this);

                if (module.hasClass('col-0')) {
                    var containerWidth = UxCB.pageCustomizePreviewContainer.outerWidth();
                    var containerMargin = UxCB.pageCustomizePreviewContainer.css('padding-left');

                    // module.css({
                    //  'margin-left': '-' +containerMargin,
                    //  'margin-right': '-' +containerMargin,
                    //  'width': containerWidth+ 'px'
                    // });
                }

                UxCB.fnModEditToolsEvent(module);
            });
            UxCB.fnModuleRefreshSort();
        }

        //page templates save as container
        if (UxCB.pageTemplatesSaveAsContainer.length) {
            var saveAsButton = UxCB.pageTemplatesSaveAsContainer.find('.ux-cb-page-template-save-as-button');
            var saveAsLayout = UxCB.pageTemplatesSaveAsContainer.find('.ux-cb-page-template-save-as-layout');
            var saveAsSubmit = UxCB.pageTemplatesSaveAsContainer.find('.ux-cb-page-template-save-as-submit');

            if ($('#page-template.ux-theme-box').length) {
                $('#page-template.ux-theme-box').find('.inside').append(UxCB.pageTemplatesSaveAsContainer);
                saveAsButton.on('click', function () {
                    saveAsLayout.addClass('flip-y-translated').css('opacity', 1);
                });

                saveAsSubmit.on('click', function () {
                    UxCB.fnPageTemplatesSaveAs(UxCB.pageTemplatesSaveAsContainer, saveAsLayout);
                });
            }
        }

        //page option template selector
        //UxCB.pageOptionTemplateSelector

        //page choose template
        if (UxCB.pageChooseTemplates.length) {
            UxCB.pageChooseTemplates.on('change', function () {
                var confirm = UxCB.fnModuleConfirm('Are you sure you want to overwrite the current layout?');

                if (confirm == true) {
                    var choose = $(this);
                    var postID = $('#post_ID').val();

                    $.post(ajaxurl, {
                        'action': 'ux_cb_page_choose_template_ajax',
                        'security': ux_cb_security.page_choose_template_nonce,
                        'templateID': choose.val(),
                        'postID': postID
                    }).done(function (result) {
                        if (result != '') {
                            //window.location.reload()
                            window.location.href = result;
                        }
                    });
                }
            });
        }

        //Call video guide 
        if (UxCB.videoGuideWrap.length) {
            UxCB.videoGuide();
        }
    });

    /*UxCB.doc.ajaxComplete(function(event, request, settings) {
        if($('.attachments-browser .js--select-attachment').length){
            $('.attachments-browser .js--select-attachment').each(function(index, element) {
                var attachment = $(this);
                var attachmentParents = attachment.parents('.attachments-browser');
                var attachmentIco = attachment.find('.icon');
                var mediaSidebar = attachmentParents.find('.media-sidebar');
                
                $.post(attachmentIco.attr('src'), 'html').done(function(result){
                    var svg = $(result).find('svg');
                    attachmentIco.after(svg);
                    attachmentIco.remove();
                });
                
                if(mediaSidebar.length){
                    if(mediaSidebar.find('.compat-field-ux_svg_color input')){
                        setTimeout(function(){
                            mediaSidebar.find('.compat-field-ux_svg_color input').wpColorPicker();
                        }, 50);
                    }
                }
            });
        }
    });*/

    //win resize
    UxCB.win.on('resize', function () {
        UxCB.fnModuleChangeRow($('.bm-builder'));
    });

    //win load
    UxCB.win.on('load', function () {
        //document.addEventListener('mouseup', UxCB.fnGetSelectionMouseup, false);

        //page module
        if (UxCB.module.length) {
            UxCB.module.each(function () {
                var module = $(this);
                var moduleID = module.data('module-id');

                switch (moduleID) {
                    case 'masonry-grid':
                        if (module.find('.grid-stack').length) {
                            UxCB.fnGridStackResize(module.find('.grid-stack'));
                        }
                        break;
                    case 'grid':
                        UxCB.fnModuleFieldCustomGridLoaded(module);
                        break;
                }
            });
        }

        UxCB.pageCustomizeModuleSelector.on('click', function (e) {
            var moduleID = false;
            if (UxCB.addModulePrototype) {
                moduleID = UxCB.addModulePrototype.data('module-id');
            }

            if (moduleID != 'group') {
                if (UxCB.pageCustomizeModuleSelector.hasClass('cross-click')) {
                    UxCB.pageCustomizeModuleSelector.removeClass('fadein on cross-click').removeAttr('style');
                    UxCB.pageCustomizeModuleSelector.find('h1').removeClass('fadein');
                }
            } else {
                UxCB.pageCustomizeModuleSelector.find('button').removeAttr('style');
                UxCB.pageCustomizeModuleSelector.find('button.ux-cb-module-group-selector').hide();
                if (e.target.nodeName !== 'BUTTON'){
                    UxCB.pageCustomizeModuleSelector.removeClass('fadein on cross-click').removeAttr('style');
                }
            }
        });

        //wp 5.0 and wp6.6
        UxCB.blockEditor = $('.block-editor');

        setTimeout(function () {
            const pageOptionButton = $('<button id="ux-cb-page-options-block-button">Button</button>');

            // Check if either of the toolbars exist
            const editPostHeaderToolbar = UxCB.blockEditor.find('.edit-post-header__toolbar');
            const editorHeaderToolbar = UxCB.blockEditor.find('.editor-header__toolbar');

            if (editPostHeaderToolbar.length || editorHeaderToolbar.length) {

                // Only select one toolbar if both are found
                const toolbarToUse = editPostHeaderToolbar.length ? editPostHeaderToolbar : editorHeaderToolbar;

                // Check if button already exists
                if ($('#ux-cb-page-options-block-button').length) return;

                // Append button to selected toolbar
                toolbarToUse.append(pageOptionButton);
            } else {
                // Subscribe to WordPress data changes
                if (typeof wp !== 'undefined' && wp.data && wp.data.subscribe) {
                    wp.data.subscribe(function () {
                        setTimeout(function () {
                            // Check again after data updates
                            const editPostHeaderToolbar = UxCB.blockEditor.find('.edit-post-header__toolbar');
                            const editorHeaderToolbar = UxCB.blockEditor.find('.editor-header__toolbar');

                            if (editPostHeaderToolbar.length || editorHeaderToolbar.length) {
                                const toolbarToUse = editPostHeaderToolbar.length ? editPostHeaderToolbar : editorHeaderToolbar;
                                if ($('#ux-cb-page-options-block-button').length) return;
                                toolbarToUse.append(pageOptionButton);
                            }
                        }, 20);
                    });
                }
            }
            pageOptionButton.on('click', function () {
                UxCB.html.addClass('ux-page-show-preview');
                UxCB.fnLoadPreviewContainer();
                UxCB.previewURL = wp.data.select('core/editor').getEditedPostPreviewLink()
            })
        }, 20);
         
    });

    UxCB.pageCustomizePreviewContainer.on('scroll', _.throttle(function() { 
        var pCST = $(this).scrollTop(),
            pCH = $(this).height(),
            cTH = UxCB.pageCustomizeTools.outerHeight();

        UxCB.module = UxCB.pageCustomizePreviewContainer.find('.module');
        UxCB.module.each(function (index) {
            var m = $(this),
                mP = m.parent(),
                mPT = m.offset().top,
                mPL = m.offset().left,
                mI = m.find('> .module-inside'),
                mIT = mI.css('margin-top') || 0,
                mIT = Number(mIT.replace('px', '')),
                mIH = mI.height(),
                mET = mI.find('> .module-edit-tools'),
                mTH = 42,
                mTPT = (mPT + mIT) - mTH,
                mTTY = mTH - mTPT;

            if (!mP.is('.sub-module-sortable')) {
                if (mTPT <= cTH && mTTY <= mIH) {
                    mET.css({
                        //'display': 'inline-block',
                        '-webkit-transform': 'translateY(' + mTTY + 'px)',
                        'transform': 'translateY(' + mTTY + 'px)'
                    });
                } else {
                    // mET.removeAttr('style');
                    mET.css({ 
                        '-webkit-transform': '',
                        'transform': ''
                    });
                }
            }
        });
    }, 30));

    // Keyboard shortcuts for Undo/Redo
    UxCB.doc.on('keydown', function(e) {
        // Only handle shortcuts when in preview mode
        if (!UxCB.html.hasClass('ux-page-show-preview')) {
            return;
        }
        
        // Don't trigger if user is typing in an input or textarea
        if ($(e.target).is('input, textarea, [contenteditable="true"]')) {
            return;
        }
        
        // Don't trigger if modal is open
        if (UxCB.modal.hasClass('ux-fade')) {
            return;
        }
        
        // Ctrl+Z or Cmd+Z for Undo
        if ((e.ctrlKey || e.metaKey) && e.keyCode === 90 && !e.shiftKey) {
            e.preventDefault();
            UxCB.history.undo();
        }
        
        // Ctrl+Y or Cmd+Y for Redo (Windows)
        // Ctrl+Shift+Z or Cmd+Shift+Z for Redo (Mac/Windows alternative)
        if ((e.ctrlKey || e.metaKey) && (e.keyCode === 89 || (e.keyCode === 90 && e.shiftKey))) {
            e.preventDefault();
            UxCB.history.redo();
        }
    });

    // Auto Save History Revisions
    UxCB.autoSaveRevisions = {
        interval: (typeof uxCbAutoSaveInterval !== 'undefined' ? uxCbAutoSaveInterval : 300) * 1000,
        timer: null,
        lastSavedContent: '',
        lastSavedModules: [],
        isInitialized: false,
        isPaused: false,
        
        init: function() {
            var self = this;
            // Wait for editor to fully load before capturing initial content
            UxCB.doc.on('ux-cb-preview-loaded', function() {
                self.captureInitialContent();
            });
            this.startTimer();
            this.bindEvents();
        },
        
        captureInitialContent: function() {
            // Capture initial content when preview is loaded
            if (UxCB.pageCustomizePreviewContainer.find('.bm-builder').length) {
                this.lastSavedContent = UxCB.fnModuleShortcodeProcess();
                this.lastSavedModules = UxCB.fnModuleUniqueArrayProcess();
                this.isInitialized = true;
                console.log('Initial content captured for auto-save comparison');
            }
        },
        
        startTimer: function() {
            var self = this;
            this.stopTimer();
            this.timer = setInterval(function() {
                if (!self.isPaused) {
                    self.saveRevision();
                }
            }, this.interval);
        },
        
        stopTimer: function() {
            if (this.timer) {
                clearInterval(this.timer);
                this.timer = null;
            }
        },
        
        resetTimer: function() {
            console.log('Auto-save timer reset');
            this.startTimer();
        },
        
        pauseTimer: function() {
            this.isPaused = true;
            console.log('Auto-save timer paused');
        },
        
        resumeTimer: function() {
            this.isPaused = false;
            console.log('Auto-save timer resumed');
            // Reset timer to restart countdown
            this.startTimer();
        },
        
        saveRevision: function(force) {
            // Only save when in preview mode
            if (!UxCB.html.hasClass('ux-page-show-preview')) {
                return;
            }
            
            // Don't save when module editing modal is open
            if (UxCB.pageFullOverlay.hasClass('open') || UxCB.modal.hasClass('ux-fade') ) {
                console.log('Module modal open, skipping auto-save');
                return;
            }
            
            var container = UxCB.pageCustomizePreviewContainer.find('.bm-builder');
            if (!container.length) {
                return;
            }
            
            // Trigger save button click to leverage existing save logic
            UxCB.pageCustomizeTools.find('button#ux-cb-page-options-save').trigger('click', 'autosave');
        },
        
        bindEvents: function() {
            var self = this;
            
            // Open revisions panel
            $('#ux-cb-page-options-revisions').on('click', function() {
                self.openPanel();
            });
            
            // Close revisions panel
            $('.ux-cb-revisions-close').on('click', function() {
                self.closePanel();
            });
            
            // Clear all revisions
            $('.ux-cb-revisions-clear').on('click', function() {
                self.clearAllRevisions();
            });
            
            // Click outside to close
            UxCB.doc.on('click', function(e) {
                var panel = $('.ux-cb-revisions-panel');
                var button = $('#ux-cb-page-options-revisions');
                if (panel.hasClass('open') && 
                    !panel.is(e.target) && 
                    panel.has(e.target).length === 0 &&
                    !button.is(e.target) &&
                    button.has(e.target).length === 0) {
                    self.closePanel();
                }
            });
            
            // Reset timer when user clicks save button manually
            UxCB.pageCustomizeTools.on('click', '#ux-cb-page-options-save', function() {
                self.resetTimer();
            });
            
            // Monitor modal open/close for module editing
            UxCB.pageFullOverlay.on('show.bs.modal', function() {
                self.pauseTimer();
            });
            
            UxCB.pageFullOverlay.on('hidden.bs.modal', function() {
                self.resumeTimer();
            });
            
            // Also check for modal visibility changes using MutationObserver as fallback
            var modalElement = UxCB.pageFullOverlay[0];
            if (modalElement) {
                var observer = new MutationObserver(function(mutations) {
                    mutations.forEach(function(mutation) {
                        if (mutation.attributeName === 'class') {
                            var isOpen = UxCB.pageFullOverlay.hasClass('open') || UxCB.modal.hasClass('open');
                            if (isOpen) {
                                self.pauseTimer();
                            } else {
                                self.resumeTimer();
                            }
                        }
                    });
                });
                observer.observe(modalElement, { attributes: true });
            }
        },
        
        openPanel: function() {
            $('.ux-cb-revisions-panel').addClass('open');
            this.loadRevisions();
        },
        
        closePanel: function() {
            $('.ux-cb-revisions-panel').removeClass('open');
        },
        
        loadRevisions: function() {
            var self = this;
            var postID = $('#post_ID').val();
            var list = $('.ux-cb-revisions-list');
            
            list.html('<li class="ux-cb-revisions-loading"><span class="spinner is-active"></span> Loading...</li>');
            
            $.post(ajaxurl, {
                'action': 'ux_cb_get_history_revisions',
                'security': ux_cb_security.get_revisions_nonce,
                'postID': postID
            }).done(function(result) {
                if (result.success) {
                    self.currentRevisions = result.data.revisions;
                    self.renderRevisions(result.data.revisions);
                } else {
                    list.html('<li class="ux-cb-revisions-empty">Failed to load revisions</li>');
                }
            }).fail(function() {
                list.html('<li class="ux-cb-revisions-empty">Failed to load revisions</li>');
            });
        },
        
        renderRevisions: function(revisions) {
            var list = $('.ux-cb-revisions-list');
            
            if (!revisions || revisions.length === 0) {
                list.html('<li class="ux-cb-revisions-empty">No revisions yet.</li>');
                return;
            }
            
            var html = '';
            $.each(revisions, function(index, rev) {
                var hasCustomTitle = rev.title && rev.title !== '';
                var displayTitle = hasCustomTitle ? rev.title : rev.time_ago;
                var autosaveLabel = (rev.autosave && !hasCustomTitle) ? '<span class="autosave-label">(Auto)</span>' : '';
                html += '<li data-revision-id="' + rev.id + '" data-revision-index="' + index + '">' +
                    '<div class="ux-cb-revision-info">' +
                    '<div class="ux-cb-revision-title-row">' +
                    '<div class="ux-cb-revision-date-display">' +
                    '<span class="ux-cb-revision-title-text">' + displayTitle + '</span>' +
                    '<span class="autosave-label-wrapper">' + autosaveLabel + '</span>' +
                    '</div>' +
                    '</div>' +
                    '<div class="ux-cb-revision-time">' + rev.date + '</div>' +
                    '</div>' +
                    '<div class="ux-cb-revision-actions">' +
                    '<button type="button" class="ux-cb-revision-rename" title="Rename"><span class="dashicons dashicons-edit"></span></button>' +
                    '<button type="button" class="ux-cb-revision-load" title="Restore this version"><span class="dashicons dashicons-undo"></span></button>' +
                    '<button type="button" class="ux-cb-revision-delete" title="Delete this revision"><span class="dashicons dashicons-trash"></span></button>' +
                    '</div>' +
                    '</li>';
            });
            
            list.html(html);
            
            // Bind load event
            list.find('.ux-cb-revision-load').on('click', function(e) {
                e.stopPropagation();
                var revisionID = $(this).closest('li').data('revision-id');
                UxCB.autoSaveRevisions.loadRevision(revisionID);
            });
            
            // Bind delete event
            list.find('.ux-cb-revision-delete').on('click', function(e) {
                e.stopPropagation();
                var revisionID = $(this).closest('li').data('revision-id');
                UxCB.autoSaveRevisions.deleteRevision(revisionID);
            });
            
            // Bind rename button click
            list.find('.ux-cb-revision-rename').on('click', function(e) {
                e.stopPropagation();
                var li = $(this).closest('li');
                UxCB.autoSaveRevisions.enterEditMode(li);
            });
            
            // Bind click on row to load (but not when clicking rename button or actions)
            list.find('li').on('click', function(e) {
                if ($(e.target).closest('.ux-cb-revision-rename, .ux-cb-revision-actions, .ux-cb-revision-edit-box').length) {
                    return;
                }
                var revisionID = $(this).data('revision-id');
                UxCB.autoSaveRevisions.loadRevision(revisionID);
            });
        },
        
        enterEditMode: function(li) {
            var revisionID = li.data('revision-id');
            var titleRow = li.find('.ux-cb-revision-title-row');
            var currentTitle = li.find('.ux-cb-revision-title-text').text();
            
            // Replace with edit box
            titleRow.html(
                '<div class="ux-cb-revision-edit-box">' +
                '<input type="text" class="ux-cb-revision-edit-input" value="' + currentTitle + '" />' +
                '<button type="button" class="ux-cb-revision-edit-save" title="Save"><span class="dashicons dashicons-yes"></span></button>' +
                '<button type="button" class="ux-cb-revision-edit-cancel" title="Cancel"><span class="dashicons dashicons-no-alt"></span></button>' +
                '</div>'
            );
            
            var input = titleRow.find('.ux-cb-revision-edit-input');
            input.focus().select();
            
            // Bind save
            titleRow.find('.ux-cb-revision-edit-save').on('click', function(e) {
                e.stopPropagation();
                var newTitle = input.val();
                UxCB.autoSaveRevisions.saveRevisionTitle(revisionID, newTitle, li);
            });
            
            // Bind cancel
            titleRow.find('.ux-cb-revision-edit-cancel').on('click', function(e) {
                e.stopPropagation();
                UxCB.autoSaveRevisions.renderRevisions(UxCB.autoSaveRevisions.currentRevisions);
            });
            
            // Bind enter key
            input.on('keypress', function(e) {
                if (e.which === 13) {
                    e.preventDefault();
                    var newTitle = input.val();
                    UxCB.autoSaveRevisions.saveRevisionTitle(revisionID, newTitle, li);
                }
            });
            
            // Bind escape key
            input.on('keydown', function(e) {
                if (e.which === 27) {
                    UxCB.autoSaveRevisions.renderRevisions(UxCB.autoSaveRevisions.currentRevisions);
                }
            });
        },
        
        saveRevisionTitle: function(revisionID, newTitle, li) {
            var postID = $('#post_ID').val();
            var self = this;
            
            $.post(ajaxurl, {
                'action': 'ux_cb_update_revision_title',
                'security': ux_cb_security.update_revision_title_nonce,
                'postID': postID,
                'revisionID': revisionID,
                'title': newTitle
            }).done(function(result) {
                if (result.success) {
                    console.log('Revision title updated successfully');
                    // Update the title in current revisions data
                    if (self.currentRevisions) {
                        $.each(self.currentRevisions, function(i, rev) {
                            if (rev.id === revisionID) {
                                rev.title = newTitle;
                            }
                        });
                    }
                    // Re-render to exit edit mode
                    self.renderRevisions(self.currentRevisions);
                } else {
                    console.error('Failed to update revision title');
                    alert('Failed to update revision title');
                }
            }).fail(function() {
                console.error('AJAX error while updating revision title');
                alert('Failed to update revision title');
            });
        },
        
        currentRevisions: null,
        
        loadRevision: function(revisionID) {
            if (!confirm('Are you sure you want to restore this version? Current changes will be saved as a new revision.')) {
                return;
            }
            
            var postID = $('#post_ID').val();
            var self = this;
            
            // Show loading
            $('.ux-cb-revisions-list li[data-revision-id="' + revisionID + '"]').addClass('active');
            
            $.post(ajaxurl, {
                'action': 'ux_cb_load_history_revision',
                'security': ux_cb_security.load_revision_nonce,
                'postID': postID,
                'revisionID': revisionID
            }).done(function(result) {
                if (result.success) {
                    // Save current state as new revision first
                    self.saveRevision();
                    
                    // Restore content
                    var container = UxCB.pageCustomizePreviewContainer.find('.bm-builder');
                    if (container.length && result.data.revision.content) {
                        // Clean up dynamic elements first
                        $('div.module-change-row').remove();
                        $('#bm-univer-color').html('');
                        
                        // The server returns HTML wrapped in bm-builder container
                        // We need to extract the inner content to avoid nested containers
                        var tempDiv = $('<div>').html(result.data.content);
                        var innerContent = tempDiv.find('.bm-builder').html() || tempDiv.html();
                        
                        // Set new content (inner HTML only)
                        container.html(innerContent);
                        
                        // Reset scroll position
                        UxCB.pageCustomizePreviewContainer.scrollTop(0);
                        
                        // Re-initialize modules with full setup
                        UxCB.module = UxCB.pageCustomizePreviewContainer.find('.module');
                        if (UxCB.module.length) {
                            // Reset existingModules array
                            UxCB.existingModules = [];
                            
                            UxCB.module.each(function() {
                                var module = $(this);
                                var moduleID = module.data('module-id');
                                var moduleUnique = module.data('module-unique');
                                var moduleContent = module.find('> .module-inside > .module-content');
                                
                                // Track existing modules
                                if (moduleUnique) {
                                    UxCB.existingModules.push(Number(moduleUnique));
                                }
                                
                                // Use fnSetMod for complete initialization
                                UxCB.fnSetMod(module);
                                
                                // Additional per-module type initialization
                                switch (moduleID) {
                                    case 'masonry-grid':
                                        if (module.find('.grid-stack').length) {
                                            // Destroy existing gridstack if any
                                            var existingGrid = module.find('.grid-stack')[0].gridstack;
                                            if (existingGrid) {
                                                existingGrid.destroy();
                                            }
                                            // Re-initialize GridStack
                                            var cellHeight = UxCB.fnGridstackCellHeight(moduleContent, 20);
                                            GridStack.init({
                                                verticalMargin: 20,
                                                column: UxCB.gridstackColumns,
                                                cellHeight: cellHeight,
                                                resizable: {
                                                    handles: 'e, se, s, sw, w'
                                                }
                                            }, module.find('.grid-stack'));
                                            UxCB.fnGridStackResize(module.find('.grid-stack'));
                                        }
                                        break;
                                        
                                    case 'grid':
                                        UxCB.fnModuleFieldCustomGridLoaded(module);
                                        var masonryList = module.find('.masonry-list');
                                        if (masonryList.length && masonryList.data('isotope')) {
                                            // Destroy and re-init isotope
                                            masonryList.isotope('destroy');
                                            var layoutMode = 'fitRows';
                                            if (masonryList.hasClass('masonry-auto') || masonryList.hasClass('metro-list')) {
                                                layoutMode = 'packery';
                                            }
                                            masonryList.isotope({
                                                itemSelector: '.grid-item',
                                                layoutMode: layoutMode,
                                                stagger: 40,
                                                hiddenStyle: { opacity: 0 },
                                                visibleStyle: { opacity: 1 }
                                            });
                                        }
                                        break;
                                        
                                    case 'single-image':
                                        var embed = module.find('.single-image-embed');
                                        if (embed.length) {
                                            UxCB.fnModuleSingleImageEmbed(embed);
                                        }
                                        break;
                                        
                                    case 'text':
                                        // Remove any existing inline editors
                                        module.find('.mce-content-body').removeAttr('contenteditable').removeClass('mce-content-body');
                                        break;
                                }
                                
                                // Re-bind sortable for group modules
                                if (moduleContent.is('.sub-module-sortable')) {
                                    // Destroy existing sortable if any
                                    if (moduleContent.data('ui-sortable')) {
                                        moduleContent.sortable('destroy');
                                    }
                                    UxCB.fnModuleSortable(moduleContent);
                                }
                            });
                            
                            UxCB.fnModuleRefreshSort();
                        }
                        
                        // Save as current state
                        setTimeout(function() {
                            UxCB.history.saveState();
                            // Update auto-save tracking to prevent immediate re-save
                            UxCB.autoSaveRevisions.lastSavedContent = result.data.revision.content;
                            UxCB.autoSaveRevisions.lastSavedModules = result.data.revision.modules || [];
                        }, 300);
                    }
                    
                    self.closePanel();
                    alert('Revision restored successfully!');
                } else {
                    alert('Failed to load revision');
                }
            }).fail(function() {
                alert('Failed to load revision');
            });
        },
        
        deleteRevision: function(revisionID) {
            if (!confirm('Are you sure you want to delete this revision?')) {
                return;
            }
            
            var postID = $('#post_ID').val();
            var self = this;
            
            $.post(ajaxurl, {
                'action': 'ux_cb_delete_history_revision',
                'security': ux_cb_security.delete_revision_nonce,
                'postID': postID,
                'revisionID': revisionID
            }).done(function(result) {
                if (result.success) {
                    self.loadRevisions();
                } else {
                    alert('Failed to delete revision');
                }
            }).fail(function() {
                alert('Failed to delete revision');
            });
        },
        
        clearAllRevisions: function() {
            if (!confirm('Are you sure you want to delete ALL revisions? This cannot be undone.')) {
                return;
            }
            
            var postID = $('#post_ID').val();
            var self = this;
            
            $.post(ajaxurl, {
                'action': 'ux_cb_clear_history_revisions',
                'security': ux_cb_security.clear_revisions_nonce,
                'postID': postID
            }).done(function(result) {
                if (result.success) {
                    self.loadRevisions();
                } else {
                    alert('Failed to clear revisions');
                }
            }).fail(function() {
                alert('Failed to clear revisions');
            });
        }
    };
    
    // Initialize auto save revisions (only if enabled)
    UxCB.doc.ready(function() {
        if (typeof uxCbAutoSaveEnabled !== 'undefined' && uxCbAutoSaveEnabled) {
            UxCB.autoSaveRevisions.init();
        } else {
            // Hide revision tools if auto-save is disabled
            $('.ux-cb-revision-tools').hide();
        }
    });

})(jQuery);