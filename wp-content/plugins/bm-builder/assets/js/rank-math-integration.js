/**
 * RankMath custom fields integration class
 */
class RankMathCustomFields {
	/**
	 * Class constructor
	 */
	constructor() {
		this.init()
		this.hooks()
	}

	/**
	 * Init the custom fields
	 */
	init() {
		this.getContent = this.getContent.bind( this )
	}

	/**
	 * Hook into Rank Math App eco-system
	 */
	hooks() {
		wp.hooks.addFilter( 'rank_math_content', 'rank-math', this.getContent, 11 )
	}

	/**
	 * Gather custom fields data for analysis
	 *
	 * @param {string} content Content to replce fields in.
	 *
	 * @return {string} Replaced content.
	 */
	getContent = function( content ) { 
		content += jQuery( '#ux-cb-page-customize-textarea-content' ).val() 
		return content
	}
}

jQuery( function() {
	setTimeout( function() {
		new RankMathCustomFields()
	}, 500 )
} )