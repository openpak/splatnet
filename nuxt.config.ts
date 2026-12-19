// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	compatibilityDate: '2025-07-15',
	modules: ['@nuxtjs/i18n', '@nuxt/eslint'],
	// The OpenPak Community app (desktop, web) reads these public, read-only Splatfest feeds
	// cross-origin. No cookies or credentials are involved, so any origin may read them.
	routeRules: {
		'/api/splatfest': { cors: true, headers: { 'Access-Control-Allow-Methods': 'GET, OPTIONS' } },
		'/api/s2/splatfest': { cors: true, headers: { 'Access-Control-Allow-Methods': 'GET, OPTIONS' } },
		'/api/s3/fests': { cors: true, headers: { 'Access-Control-Allow-Methods': 'GET, OPTIONS' } }
	},
	typescript: {
		typeCheck: true
	},
	eslint: {
		config: {
			standalone: false
		}
	},
	i18n: {
		compilation: {
			strictMessage: false
		},
		detectBrowserLanguage: {
			useCookie: false,
			redirectOn: 'root'
		},
		restructureDir: '',
		strategy: 'no_prefix',
		defaultLocale: 'en-US',
		vueI18n: '../i18n.config.ts',
		locales: [
			{ code: 'ja-JP', name: '日本語', file: 'ja_JP.json' },
			{ code: 'en-US', name: 'English (United States)', file: 'en_US.json' },
			{ code: 'es-ES', name: 'Español', file: 'es_ES.json' }
		]
	},
	// TODO: How do I actually validate this now that we're importing it here?
	runtimeConfig: {
		nitro: {
			envPrefix: 'PN_SPLATOON_WEBSITE_'
		},
		boss: {
			aes_key: '',
			hmac_key: '',
			domain: '',
			internal_url: '',
			app_id: ''
		},
		grpc: {
			account: {
				api_key: '',
				host: '',
				port: ''
			},
			friends: {
				api_key: '',
				host: '',
				port: ''
			}
		},
		log: {
			format: 'pretty',
			level: 'warn'
		},
		// openpak.org single sign-on: the website as this container reaches it, and the key that
		// signs the session cookies. The client secret is SSO_CLIENT_OPENSPLAT_SECRET.
		sso: {
			url: '',
			sessionKey: ''
		},
		juddURL: '',
		s2NexURL: '',
		s2BcatURL: '',
		s3NplnURL: '',
		rewardsURL: '',
		postgresURI: '',
		maxResponse: 12,
		fileCacheDir: './',
		public: {
			hostname: ''
		}
	}
});
