import { registerPlugin } from '@wordpress/plugins';
import { PluginSidebar as EditPostPluginSidebar } from '@wordpress/edit-post';
import * as editorPackage from '@wordpress/editor';
import { PanelBody, TextControl, TextareaControl, Button } from '@wordpress/components';
import { useSelect, useDispatch, select } from '@wordpress/data';
import { useState, useEffect } from 'react';
import { generateSeoMetaAi, getSettings, suggestKeywords } from './api';

// WordPress 6.6 moved PluginSidebar to wp.editor; the old location still works
// but logs a deprecation warning in the console on every editor load.
const PluginSidebar = editorPackage.PluginSidebar || EditPostPluginSidebar;

// Icons carry meaning, so each also ships a label for screen readers.
const CHECK_STATUS = {
	pass: { color: '#10b981', icon: '✓', label: 'Pass' },
	warn: { color: '#f59e0b', icon: '⚠', label: 'Improve' },
	fail: { color: '#ef4444', icon: '✗', label: 'Fail' },
	note: { color: '#64748b', icon: 'ⓘ', label: 'Note' },
};

// Block markup is not prose: HTML comments carry block attributes (and JSON),
// entities would inflate character counts, and script/style bodies are not
// readable text. Parse instead of regex-stripping so the numbers match what a
// visitor actually reads.
const toPlainText = ( html ) => {
	const stripped = String( html || '' )
		.replace( /<!--[\s\S]*?-->/g, ' ' )
		.replace( /<(script|style)\b[\s\S]*?<\/\1>/gi, ' ' );
	try {
		return new DOMParser().parseFromString( stripped, 'text/html' ).body.textContent || '';
	} catch ( e ) {
		return stripped.replace( /<[^>]*>/g, ' ' );
	}
};

// Custom Sidebar Component
const FrankSeoSidebar = () => {
	// 1. Select data from WordPress Editor Store
	const { meta, postTitle, postContent, permalink } = useSelect( ( select ) => {
		const editor = select( 'core/editor' );
		return {
			meta: editor.getEditedPostAttribute( 'meta' ) || {},
			postTitle: editor.getEditedPostAttribute( 'title' ) || '',
			postContent: editor.getEditedPostContent() || '',
			permalink: editor.getPermalink() || '',
		};
	} );

	const { editPost } = useDispatch( 'core/editor' );

	// 2. Local State / Helper variables for custom meta fields
	const seoTitle = meta._frank_seo_title || '';
	const seoDesc = meta._frank_seo_description || '';
	const focusKeyword = meta._frank_seo_focus_keyword || '';
	const robotsIndex = meta._frank_seo_robots_index || 'index';
	const robotsFollow = meta._frank_seo_robots_follow || 'follow';
	const canonicalUrl = meta._frank_seo_canonical || '';
	const ogTitle = meta._frank_seo_og_title || '';
	const ogDesc = meta._frank_seo_og_description || '';
	const ogImage = meta._frank_seo_og_image || '';
	const customSchema = meta._frank_seo_custom_schema || '';

	// Update meta values helper. The current meta is read from the store rather
	// than from this render's closure: the AI suggestion writes the title and
	// the description in one handler, and spreading the render-time value dropped
	// the first of the two edits.
	const updateMeta = ( key, value ) => {
		const current = select( 'core/editor' ).getEditedPostAttribute( 'meta' ) || {};
		editPost( {
			meta: {
				...current,
				[ key ]: value,
			},
		} );
	};

	// Preview Tab state ('desktop' or 'mobile')
	const [ previewDevice, setPreviewDevice ] = useState( 'desktop' );

	// 3. Real-Time SEO Analyzer Logic
	// Every check declares a weight; a check that cannot run yet (no focus
	// keyword) is skipped and drops out of the denominator, so 100 stays
	// reachable instead of capping out at 78%.
	const [ score, setScore ] = useState( 0 );
	const [ checklist, setChecklist ] = useState( [] );

	const [ isGenerating, setIsGenerating ] = useState( false );
	const [ aiError, setAiError ] = useState( '' );
	const [ aiSuccess, setAiSuccess ] = useState( false );

	// The AI panel is only shown when the site owner has stored their own Gemini
	// key. Rendering a button that can only return HTTP 400 is worse than
	// rendering nothing.
	const [ hasApiKey, setHasApiKey ] = useState( null );

	useEffect( () => {
		getSettings()
			.then( ( response ) => {
				const settings = response?.settings || response || {};
				// The key itself never reaches the browser; the API reports whether
				// one is stored instead.
				setHasApiKey( Boolean( settings.hasGeminiApiKey || settings.hasAiProvider ) );
			} )
			.catch( () => setHasApiKey( false ) );
	}, [] );

	// Deterministic helpers. These read this page only, so they work without a
	// key and never spend the owner's Gemini quota.
	const [ previousMeta, setPreviousMeta ] = useState( null );
	const [ keywordIdeas, setKeywordIdeas ] = useState( [] );
	const [ keywordLoading, setKeywordLoading ] = useState( false );
	const [ contentToolsNote, setContentToolsNote ] = useState( '' );

	const buildFallbackMeta = () => {
		const keyword = String( focusKeyword || '' ).trim();
		const plain = toPlainText( postContent ).replace( /\s+/g, ' ' ).trim();
		const baseTitle = toPlainText( postTitle ).trim();
		const parts = [];

		if ( baseTitle ) {
			parts.push( baseTitle );
		}

		// Only append the keyword when the title does not already contain it.
		if ( keyword && ! baseTitle.toLowerCase().includes( keyword.toLowerCase() ) ) {
			parts.push( keyword );
		}

		let title = parts.join( ' — ' ) || keyword || 'Untitled page';

		if ( title.length > 60 ) {
			title = title.slice( 0, 60 );
			const cut = title.lastIndexOf( ' ' );
			if ( cut > 30 ) {
				title = title.slice( 0, cut );
			}
		}

		let description = plain;

		if ( keyword && description && ! description.toLowerCase().includes( keyword.toLowerCase() ) ) {
			description = `${ keyword }: ${ description }`;
		}

		if ( ! description ) {
			description = baseTitle || keyword;
		}

		if ( description.length > 160 ) {
			description = description.slice( 0, 157 );
			const cut = description.lastIndexOf( ' ' );
			if ( cut > 100 ) {
				description = description.slice( 0, cut );
			}
			description = description.replace( /[,;:.\-–—\s]+$/, '' ) + '…';
		}

		return { title: title.trim(), description: description.trim() };
	};

	const applyGeneratedMeta = ( title, description, note ) => {
		// Remember what was there so one click can put it back.
		setPreviousMeta( { title: seoTitle, description: seoDesc } );
		updateMeta( '_frank_seo_title', title );
		updateMeta( '_frank_seo_description', description );
		setContentToolsNote( note || '' );
	};

	const handleFallbackMeta = () => {
		const generated = buildFallbackMeta();
		applyGeneratedMeta( generated.title, generated.description, 'Built from this page’s title and content.' );
	};

	const handleSuggestKeywords = async () => {
		setKeywordLoading( true );
		setContentToolsNote( '' );
		try {
			const response = await suggestKeywords( toPlainText( postTitle ), toPlainText( postContent ).slice( 0, 4000 ) );
			const ideas = Array.isArray( response?.keywords ) ? response.keywords : [];
			setKeywordIdeas( ideas );
			if ( ! ideas.length ) {
				setContentToolsNote( 'Not enough text on this page to suggest a keyword yet.' );
			}
		} catch ( err ) {
			console.error( 'Keyword suggestion failed:', err );
			setContentToolsNote( err.response?.data?.message || 'Could not suggest keywords.' );
		} finally {
			setKeywordLoading( false );
		}
	};

	const handleUndoMeta = () => {
		if ( ! previousMeta ) {
			return;
		}

		updateMeta( '_frank_seo_title', previousMeta.title );
		updateMeta( '_frank_seo_description', previousMeta.description );
		setPreviousMeta( null );
		setAiSuccess( false );
		setContentToolsNote( '' );
	};

	useEffect( () => {
		const checks = [];
		const add = ( id, text, status, weight = 0 ) => checks.push( { id, text, status, weight } );

		const contentText = toPlainText( postContent );
		const wordCount = contentText.trim().split( /\s+/ ).filter( Boolean ).length;
		const titleText = toPlainText( seoTitle || postTitle ).trim();
		const descText = toPlainText( seoDesc ).trim();
		const keyword = String( focusKeyword || '' ).trim();

		// 1-5. Focus keyword and how it is used.
		if ( keyword ) {
			const kwLower = keyword.toLowerCase();
			const kwWordCount = kwLower.split( /\s+/ ).filter( Boolean ).length || 1;
			const escapedKw = kwLower.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' );

			let kwCount = 0;
			try {
				// Boundaries that still work for "C++", "3D" and non-Latin scripts.
				kwCount = ( contentText.toLowerCase().match( new RegExp( `(?<![\\p{L}\\p{N}])${ escapedKw }(?![\\p{L}\\p{N}])`, 'gu' ) ) || [] ).length;
			} catch ( e ) {
				kwCount = contentText.toLowerCase().split( kwLower ).length - 1;
			}

			add( 'has-kw', `Focus keyword: “${ keyword }”`, 'pass', 5 );

			add(
				'kw-in-title',
				titleText.toLowerCase().includes( kwLower ) ? 'Keyword appears in the title' : 'Keyword is missing from the title',
				titleText.toLowerCase().includes( kwLower ) ? 'pass' : 'fail',
				20
			);

			add(
				'kw-in-desc',
				descText.toLowerCase().includes( kwLower ) ? 'Keyword appears in the meta description' : 'Keyword is missing from the meta description',
				descText.toLowerCase().includes( kwLower ) ? 'pass' : 'fail',
				15
			);

			add(
				'kw-in-content',
				kwCount > 0 ? `Keyword appears ${ kwCount }× in the content` : 'Keyword does not appear in the content',
				kwCount > 0 ? 'pass' : 'fail',
				20
			);

			// Density is a share of the words written, so a three-word phrase
			// counts three words — not one. Nothing to measure when the phrase is
			// absent, and the content row above already says so, so the check is
			// skipped rather than docked twice.
			// A single mention in a 20-word note is not "repetition"; density only
			// means something once there is real prose to measure it against.
			if ( kwCount > 0 && wordCount >= 100 ) {
				const density = ( ( kwCount * kwWordCount ) / wordCount ) * 100;
				const densityLabel = `${ density.toFixed( 2 ) }%`;
				if ( density > 2.5 ) {
					add( 'kw-density', `Keyword density is ${ densityLabel } — that reads as repetition`, 'warn', 10 );
				} else if ( density < 0.5 ) {
					add( 'kw-density', `Keyword density is ${ densityLabel } — the phrase is barely used`, 'warn', 10 );
				} else {
					add( 'kw-density', `Keyword density is ${ densityLabel }`, 'pass', 10 );
				}
			}
		} else {
			add( 'has-kw', 'No focus keyword set — keyword checks are skipped', 'warn', 5 );
		}

		// 6. Title length. Google truncates by pixel width; ~60 characters is a
		// practical ceiling, not a rule.
		if ( ! titleText ) {
			add( 'title-len', 'There is no title yet', 'fail', 15 );
		} else if ( titleText.length > 60 ) {
			add( 'title-len', `Title is ${ titleText.length } characters — Google usually cuts around 60`, 'warn', 15 );
		} else if ( titleText.length < 40 ) {
			add( 'title-len', `Title is ${ titleText.length } characters — a little short for a search result`, 'warn', 15 );
		} else {
			add( 'title-len', `Title is ${ titleText.length } characters`, 'pass', 15 );
		}

		// 7. Meta description length.
		if ( ! descText ) {
			add( 'desc-len', 'Meta description is missing', 'fail', 15 );
		} else if ( descText.length > 160 ) {
			add( 'desc-len', `${ descText.length } characters — Google shows about 155 and rewrites the rest`, 'warn', 15 );
		} else if ( descText.length < 120 ) {
			add( 'desc-len', `${ descText.length } characters — short descriptions are rewritten more often`, 'warn', 15 );
		} else {
			add( 'desc-len', `Meta description is ${ descText.length } characters`, 'pass', 15 );
		}

		// 8. Length is reported, not scored: word count is not a ranking factor
		// and short pages can answer a query completely.
		add(
			'content-len',
			`${ wordCount } ${ wordCount === 1 ? 'word' : 'words' } of content${ wordCount < 300 ? ' — enough if this page fully answers its topic' : '' }`,
			'note',
			0
		);

		const scoredChecks = checks.filter( ( check ) => check.weight > 0 );
		const maxPoints = scoredChecks.reduce( ( sum, check ) => sum + check.weight, 0 );
		const earnedPoints = scoredChecks
			.filter( ( check ) => check.status === 'pass' )
			.reduce( ( sum, check ) => sum + check.weight, 0 );

		setScore( maxPoints > 0 ? Math.round( ( earnedPoints / maxPoints ) * 100 ) : 0 );
		setChecklist( checks );
	}, [ postTitle, postContent, seoTitle, seoDesc, focusKeyword ] );

	// Raw JSON-LD that does not parse is silently dropped by the renderer, so the
	// sidebar says so before the author saves.
	const customSchemaError = ( () => {
		if ( ! String( customSchema ).trim() ) {
			return '';
		}
		try {
			const parsed = JSON.parse( customSchema );
			return parsed && typeof parsed === 'object' ? '' : 'JSON-LD must be an object or an array of objects.';
		} catch ( e ) {
			return 'Not valid JSON — nothing will be output on the front end.';
		}
	} )();

	const canonicalError = canonicalUrl.trim() && ! /^https?:\/\/\S+$/i.test( canonicalUrl.trim() )
		? 'Use a full URL starting with http:// or https://.'
		: '';

	const ogImageError = ogImage.trim() && ! /^https?:\/\/\S+$/i.test( ogImage.trim() )
		? 'Use a full URL starting with http:// or https://.'
		: '';

	// Length hints use the same plain-text count as the checklist, so the two
	// never disagree about a title that contains an entity or markup.
	const titleLength = toPlainText( seoTitle || postTitle ).trim().length;
	const descLength = toPlainText( seoDesc ).trim().length;

	const handlePickSocialImage = () => {
		if ( ! window.wp || typeof window.wp.media !== 'function' ) {
			return;
		}
		const frame = window.wp.media( {
			title: 'Select Social Image',
			button: { text: 'Use this image' },
			multiple: false,
			library: { type: 'image' },
		} );
		frame.on( 'select', () => {
			const attachment = frame.state().get( 'selection' ).first().toJSON();
			if ( attachment && attachment.url ) {
				updateMeta( '_frank_seo_og_image', attachment.url );
			}
		} );
		frame.open();
	};

	// Determine score theme colors
	const scoreColor = score >= 85 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';

	return (
		<PluginSidebar
			name="frank-seo-sidebar"
			title="Frank SEO Checker"
			icon="chart-area"
		>
			<div className="frank-seo-sidebar-content">
			<PanelBody title="Google Snippet Preview" initialOpen={ true }>
				<div style={ { display: 'flex', gap: '8px', marginBottom: '16px' } }>
					<Button
						isSmall
						isPressed={ previewDevice === 'desktop' }
						onClick={ () => setPreviewDevice( 'desktop' ) }
					>
						Desktop
					</Button>
					<Button
						isSmall
						isPressed={ previewDevice === 'mobile' }
						onClick={ () => setPreviewDevice( 'mobile' ) }
					>
						Mobile
					</Button>
				</div>

				{ /* Snippet Preview Box */ }
				<div style={ {
					border: '1px solid #e2e8f0',
					borderRadius: '8px',
					padding: '12px',
					background: '#fff',
					color: '#1a0dab',
					fontFamily: 'arial, sans-serif',
					fontSize: previewDevice === 'mobile' ? '14px' : '16px',
					lineHeight: '1.2',
					maxWidth: previewDevice === 'mobile' ? '360px' : '600px'
				} }>
					{ /* Domain / URL path */ }
					<div style={ { color: '#202124', fontSize: '12px', paddingBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }>
						{ permalink || 'https://example.com' }
					</div>
					{ /* SEO Title */ }
					<div style={ { color: '#1a0dab', fontSize: previewDevice === 'mobile' ? '16px' : '20px', fontWeight: 'normal', textDecoration: 'none', cursor: 'pointer', paddingBottom: '4px' } }>
						{ seoTitle || postTitle || 'Please enter a title...' }
					</div>
					{ /* SEO Description */ }
					<div style={ { color: '#4d5156', fontSize: '14px', lineHeight: '1.4' } }>
						{ seoDesc || 'Please enter a meta description to preview snippet output here...' }
					</div>
				</div>
			</PanelBody>

			<PanelBody title="SEO Score & Analyzer" initialOpen={ true }>
				{ /* Circular Score Display */ }
				<div style={ { display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '20px 0', gap: '16px' } }>
					<div style={ {
						width: '72px',
						height: '72px',
						borderRadius: '50%',
						border: `6px solid ${scoreColor}`,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: '20px',
						fontWeight: 'bold',
						color: '#0f172a'
					} }>
						{ score }%
					</div>
					<div>
						<h4 style={ { margin: '0 0 4px 0', fontWeight: 'bold', color: '#0f172a' } }>On-Page Score</h4>
						<p style={ { margin: 0, fontSize: '12px', color: '#64748b' } }>
							{ score >= 85
								? 'Nothing important left unfixed.'
								: score >= 60
									? 'A few basics still need work.'
									: 'Several basics are missing.' }
						</p>
					</div>
				</div>

				{ /* Checklist items */ }
				<div style={ { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' } }>
					{ checklist.map( ( check ) => {
						const styles = CHECK_STATUS[ check.status ] || CHECK_STATUS.note;
						return (
							<div key={ check.id } style={ { display: 'flex', gap: '8px', fontSize: '13px', alignItems: 'flex-start' } }>
								<span aria-hidden="true" style={ { color: styles.color, fontWeight: 'bold', minWidth: '16px' } }>{ styles.icon }</span>
								<span className="screen-reader-text">{ styles.label }: </span>
								<span style={ { color: check.status === 'note' ? '#64748b' : '#334155' } }>{ check.text }</span>
							</div>
						);
					} ) }
				</div>

				<p style={ { margin: '14px 0 0', fontSize: '11px', color: '#64748b', lineHeight: 1.4 } }>
					Length and density targets are writing guidelines, not ranking factors. Google does not rank pages by word count.
				</p>
			</PanelBody>

			<PanelBody title="SEO Configuration" initialOpen={ true }>
				<TextControl
					label="Focus Keyword"
					value={ focusKeyword }
					onChange={ ( val ) => updateMeta( '_frank_seo_focus_keyword', val ) }
					placeholder="Enter focus keyword..."
				/>

				{ /* Always available: these helpers read this page only, so they work
				     without a Gemini key and never spend the owner's quota. */ }
				<div style={ {
					background: 'rgba(15, 23, 42, 0.03)',
					border: '1px solid rgba(15, 23, 42, 0.08)',
					borderRadius: '8px',
					padding: '12px',
					marginBottom: '20px'
				} }>
					<h5 style={ { margin: '0 0 6px 0', fontSize: '13px', fontWeight: 'bold', color: '#1e293b' } }>
						Content tools
					</h5>
					<p style={ { fontSize: '11px', color: '#64748b', margin: '0 0 10px 0', lineHeight: '1.4' } }>
						Generated from this page alone — no AI request, no quota used.
					</p>
					<Button
						isSecondary
						onClick={ handleFallbackMeta }
						style={ { width: '100%', justifyContent: 'center', height: '30px', fontSize: '12px' } }
					>
						Fill title & description from content
					</Button>
					<Button
						isTertiary
						isBusy={ keywordLoading }
						disabled={ keywordLoading }
						onClick={ handleSuggestKeywords }
						style={ { marginTop: '4px', fontSize: '12px' } }
					>
						Suggest focus keywords
					</Button>
					{ keywordIdeas.length > 0 && (
						<div style={ { display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' } }>
							{ keywordIdeas.map( ( idea ) => (
								<Button
									key={ idea }
									isSmall
									isSecondary
									onClick={ () => updateMeta( '_frank_seo_focus_keyword', idea ) }
								>
									{ idea }
								</Button>
							) ) }
						</div>
					) }
					{ previousMeta && (
						<Button
							isTertiary
							onClick={ handleUndoMeta }
							style={ { marginTop: '4px', fontSize: '12px' } }
						>
							↩ Undo last title/description change
						</Button>
					) }
					{ contentToolsNote && (
						<p style={ { fontSize: '11px', color: '#64748b', margin: '8px 0 0', lineHeight: '1.4' } }>
							{ contentToolsNote }
						</p>
					) }
				</div>

				{ /* AI Meta Assistant: hidden entirely until a key exists */ }
				{ hasApiKey && (
				<div style={ { 
					background: 'color-mix(in oklab, var(--accent) 4%, transparent)', 
					border: '1px dashed color-mix(in oklab, var(--accent) 30%, transparent)', 
					borderRadius: '8px', 
					padding: '12px', 
					marginBottom: '20px' 
				} }>
					<h5 style={ { margin: '0 0 6px 0', fontSize: '13px', fontWeight: 'bold', color: '#1e293b' } }>
						✨ AI Meta Suggestions
					</h5>
					<p style={ { fontSize: '11px', color: '#64748b', margin: '0 0 10px 0', lineHeight: '1.4' } }>
						Suggest title and description based on page content and focus keyword.
					</p>
					{ aiError && (
						<div style={ { 
							color: '#ef4444', 
							background: '#fef2f2', 
							border: '1px solid #fca5a5', 
							borderRadius: '6px', 
							padding: '6px 8px', 
							fontSize: '11px', 
							marginBottom: '10px',
							lineHeight: '1.3'
						} }>
							{ aiError }
						</div>
					) }
					{ aiSuccess && (
						<div style={ { 
							color: '#10b981', 
							background: '#ecfdf5', 
							border: '1px solid #6ee7b7', 
							borderRadius: '6px', 
							padding: '6px 8px', 
							fontSize: '11px', 
							marginBottom: '10px',
							lineHeight: '1.3'
						} }>
							Metadata generated and applied successfully!
							{ previousMeta && (
								<div style={ { marginTop: '4px' } }>
									<Button isLink onClick={ handleUndoMeta } style={ { fontSize: '11px' } }>
										↩ Undo last title/description change
									</Button>
								</div>
							) }
						</div>
					) }
					<Button
						isSecondary
						isBusy={ isGenerating }
						disabled={ isGenerating }
						onClick={ async () => {
							setIsGenerating( true );
							setAiError( '' );
							setAiSuccess( false );
							try {
								const response = await generateSeoMetaAi( postTitle, postContent, focusKeyword );
								if ( response && response.success && response.title && response.description ) {
									setPreviousMeta( { title: seoTitle, description: seoDesc } );
									updateMeta( '_frank_seo_title', response.title );
									updateMeta( '_frank_seo_description', response.description );
									setAiSuccess( true );
								} else {
									setAiError( response?.message || 'Failed to generate SEO metadata.' );
								}
							} catch ( err ) {
								console.error( 'AI generation failed:', err );
								const message = err.response?.data?.message || err.message || 'An error occurred during metadata generation.';
								setAiError( message );
							} finally {
								setIsGenerating( false );
							}
						} }
						style={ { width: '100%', justifyContent: 'center', height: '30px', fontSize: '12px' } }
					>
						✨ AI Suggest Title & Desc
					</Button>
				</div>

				) }

				<TextControl
					label="Custom SEO Title"
					value={ seoTitle }
					onChange={ ( val ) => updateMeta( '_frank_seo_title', val ) }
					help={ `${ titleLength } characters — Google usually shows about 40 to 60` }
				/>

				<TextareaControl
					label="Meta Description"
					value={ seoDesc }
					onChange={ ( val ) => updateMeta( '_frank_seo_description', val ) }
					help={ `${ descLength } characters — Google usually shows about 120 to 160` }
				/>

				<TextControl
					label="Canonical URL"
					value={ canonicalUrl }
					onChange={ ( val ) => updateMeta( '_frank_seo_canonical', val ) }
					placeholder={ permalink }
					help={ canonicalError }
				/>

				<div className="frank-seo-robots-stack">
					<div className="frank-seo-robots-control">
						<span className="frank-seo-robots-label">Robots Index</span>
						<div className="frank-seo-robots-buttons" role="group" aria-label="Robots Index">
							<Button
								isSmall
								variant={ robotsIndex !== 'noindex' ? 'primary' : 'secondary' }
								aria-pressed={ robotsIndex !== 'noindex' }
								onClick={ () => updateMeta( '_frank_seo_robots_index', 'index' ) }
							>
								Index
							</Button>
							<Button
								isSmall
								variant={ robotsIndex === 'noindex' ? 'primary' : 'secondary' }
								aria-pressed={ robotsIndex === 'noindex' }
								onClick={ () => updateMeta( '_frank_seo_robots_index', 'noindex' ) }
							>
								No Index
							</Button>
						</div>
					</div>
					<div className="frank-seo-robots-control">
						<span className="frank-seo-robots-label">Robots Follow</span>
						<div className="frank-seo-robots-buttons" role="group" aria-label="Robots Follow">
							<Button
								isSmall
								variant={ robotsFollow !== 'nofollow' ? 'primary' : 'secondary' }
								aria-pressed={ robotsFollow !== 'nofollow' }
								onClick={ () => updateMeta( '_frank_seo_robots_follow', 'follow' ) }
							>
								Follow
							</Button>
							<Button
								isSmall
								variant={ robotsFollow === 'nofollow' ? 'primary' : 'secondary' }
								aria-pressed={ robotsFollow === 'nofollow' }
								onClick={ () => updateMeta( '_frank_seo_robots_follow', 'nofollow' ) }
							>
								No Follow
							</Button>
						</div>
					</div>
				</div>
			</PanelBody>

			<PanelBody title="Social Media (OpenGraph)" initialOpen={ false }>
				<p style={{ fontSize: '11px', color: '#64748b', marginBottom: '10px', marginTop: '0' }}>
					Overrides the default SEO metadata when shared on Facebook, X (Twitter), and LinkedIn.
				</p>
				<TextControl
					label="Social Title"
					value={ ogTitle }
					onChange={ ( val ) => updateMeta( '_frank_seo_og_title', val ) }
					placeholder="Leave blank to use SEO Title"
				/>
				<TextareaControl
					label="Social Description"
					value={ ogDesc }
					onChange={ ( val ) => updateMeta( '_frank_seo_og_description', val ) }
					placeholder="Leave blank to use SEO Desc"
				/>
				<TextControl
					label="Social Image URL"
					value={ ogImage }
					onChange={ ( val ) => updateMeta( '_frank_seo_og_image', val ) }
					placeholder="https://..."
					help={
						ogImageError || (
							<span style={ { fontSize: '11px' } }>Leave blank to automatically use the Featured Image.</span>
						)
					}
				/>
				<div className="frank-seo-media-actions">
					<Button variant="secondary" isSmall onClick={ handlePickSocialImage }>
						{ ogImage ? 'Change Image' : 'Choose Image' }
					</Button>
					{ ogImage && (
						<Button variant="tertiary" isSmall isDestructive onClick={ () => updateMeta( '_frank_seo_og_image', '' ) }>
							Remove
						</Button>
					) }
				</div>
				{ ogImage && ! ogImageError && (
					<div className="frank-seo-media-preview">
						<img src={ ogImage } alt="Social preview" />
					</div>
				) }
			</PanelBody>

			<PanelBody title="Advanced Schema Builder" initialOpen={ false }>
				<p style={{ fontSize: '11px', color: '#64748b', marginBottom: '10px', marginTop: '0' }}>
					Frank SEO turns Rank Math and Yoast FAQ blocks on this page into FAQPage schema automatically. To add any other markup (a Recipe or Course, say), paste the JSON-LD here.
				</p>
				<TextareaControl
					label="Raw JSON-LD"
					value={ customSchema }
					onChange={ ( val ) => updateMeta( '_frank_seo_custom_schema', val ) }
					placeholder='{&#10;  "@context": "https://schema.org",&#10;  "@type": "Recipe",&#10;  "name": "Pizza",&#10;  ...&#10;}'
					rows={ 8 }
					style={{ fontFamily: 'monospace', fontSize: '11px' }}
					help={
						<span style={{ fontSize: '11px' }}>
							{ customSchemaError ? (
								<span style={{ color: '#b32d2e' }}>{ customSchemaError }</span>
							) : (
								<>Need help? <a href="https://technicalseo.com/tools/schema-markup-generator/" target="_blank" rel="noreferrer">Generate Schema code for free here</a>.</>
							) }
						</span>
					}
				/>
			</PanelBody>
			</div>
		</PluginSidebar>
	);
};

registerPlugin( 'frank-seo-editor-sidebar', {
	render: FrankSeoSidebar,
	icon: 'chart-area',
} );
