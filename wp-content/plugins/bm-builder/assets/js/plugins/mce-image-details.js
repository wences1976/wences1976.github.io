(function($, _){
    if (wp && wp.media && wp.media.events) {
        wp.media.events.on( 'editor:image-edit', function (data) {
            data.metadata.img_m_size = data.editor.dom.getAttrib( data.image, 'data-img_m_size' ); 
            data.metadata.img_t_size = data.editor.dom.getAttrib( data.image, 'data-img_t_size' ); 
        } );
        wp.media.events.on( 'editor:image-update', function (data) {
            data.editor.dom.setAttrib( data.image, 'data-img_m_size', data.metadata.img_m_size );
            data.editor.dom.setAttrib( data.image, 'data-img_t_size', data.metadata.img_t_size );
            $(data.image).css({'--imgintext-width-m':data.metadata.img_m_size+'px', '--imgintext-width-t':data.metadata.img_t_size+'px'});
        } );
    }
}(jQuery, _));