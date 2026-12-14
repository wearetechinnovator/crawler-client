import illustration from '@/assets/img/quanto-signin.webp';

// Keep the joints and the LED display in the illustration's native coordinates.
export default function SignInBot() {
	return (
		<svg className="signin-bot" viewBox="0 0 1122 1402" aria-hidden="true">
			<defs>
				<path id="bot-chat-left" d="M111.5 303 C113 254 146 220 195 219.5 Q220 219 280 228.5
					C318 233 347 269 346.5 307 C346 339 332 362 304 377.5 Q297 380 299 389
					L302.5 405 C304 419 292 422 279 411 L253 390 Q248 386 239 386 L184 382
					C143 380 110 344 111.5 303Z" />
				<path id="bot-chat-right" d="M824 442 C824 402 854 369 894 365 Q948 359 967 359
					C1009 359 1044 394 1043.5 436 C1042 479 1013 510 969 513 L912 515.5
					Q906 516 900 521 L878 538 C865 547 855 542 859 528 L862 516 Q864 508 859 505
					C837 496 822 465 824 442Z" />
				<clipPath id="bot-chat-left-clip"><use href="#bot-chat-left" /></clipPath>
				<clipPath id="bot-chat-right-clip"><use href="#bot-chat-right" /></clipPath>
				<linearGradient id="bot-chat-blue" x2=".3" y2="1">
					<stop stopColor="#0076f9" />
					<stop offset="1" stopColor="#1238e0" />
				</linearGradient>
				<linearGradient id="bot-chat-purple" x2="0" y2="1">
					<stop stopColor="#9437fc" />
					<stop offset="1" stopColor="#6532fc" />
				</linearGradient>
				<path id="bot-left" d="M277 667 C276 645 294 634 313 635 C353 637 402 669 425 701
					C444 732 426 753 392 752.5 C351 752 278 714 277 667Z" />
				<path id="bot-right" d="M690 695 C708 657 758 624 800 620 C835 620 840 650 822 676
					C798 708 761 734 720 735.5 Q702 735 695 726 Q695 710 690 695Z" />
				<clipPath id="bot-left-clip"><use href="#bot-left" /></clipPath>
				<clipPath id="bot-right-clip"><use href="#bot-right" /></clipPath>
				<clipPath id="bot-behind-arms">
					<path d="M250 617 H413 L405 770 H250Z M689 680 L706 619 H850 V760 H696 L695 714Z" />
				</clipPath>
				<filter id="bot-soft" colorInterpolationFilters="sRGB" x="-25%" y="-25%" width="150%" height="150%">
					<feGaussianBlur stdDeviation="4" />
				</filter>
				<linearGradient id="bot-blue" x2=".65" y2="1">
					<stop stopColor="#2834eb" />
					<stop offset=".55" stopColor="#3038f1" />
					<stop offset="1" stopColor="#3a30f7" />
				</linearGradient>
				<linearGradient id="bot-violet">
					<stop stopColor="#4c32f6" />
					<stop offset="1" stopColor="#7133fc" />
				</linearGradient>
				<linearGradient id="bot-screen">
					<stop stopColor="#010c47" />
					<stop offset=".55" stopColor="#031258" />
					<stop offset="1" stopColor="#13177d" />
				</linearGradient>
			</defs>

			<image id="bot-art" href={illustration} width="1122" height="1402" />
			<g className="bot-motion">
				{/* Fill in the background behind the moving parts. */}
				<g strokeWidth="22">
					<use href="#bot-chat-left" fill="url(#bot-chat-blue)" stroke="url(#bot-chat-blue)" filter="url(#bot-soft)" />
					<use href="#bot-chat-right" fill="url(#bot-chat-purple)" stroke="url(#bot-chat-purple)" filter="url(#bot-soft)" />
				</g>
				<g className="bot-bubble bot-bubble-left">
					<use href="#bot-art" clipPath="url(#bot-chat-left-clip)" />
				</g>
				<g className="bot-bubble bot-bubble-right">
					<use href="#bot-art" clipPath="url(#bot-chat-right-clip)" />
				</g>

				<g clipPath="url(#bot-behind-arms)" strokeWidth="22">
					<use href="#bot-left" fill="url(#bot-blue)" stroke="url(#bot-blue)" filter="url(#bot-soft)" />
					<use href="#bot-right" fill="url(#bot-violet)" stroke="url(#bot-violet)" filter="url(#bot-soft)" />
				</g>
				<g className="bot-left-arm">
					<use href="#bot-art" clipPath="url(#bot-left-clip)" />
				</g>
				<g className="bot-right-arm">
					<use href="#bot-art" clipPath="url(#bot-right-clip)" />
				</g>

				<g className="bot-display" transform="rotate(-5 600 522)">
					<rect x="473" y="475" width="261" height="70" rx="32" fill="url(#bot-screen)" filter="url(#bot-soft)" />
					<g className="bot-eyes" fill="none" strokeLinecap="round">
						<path transform="translate(491 525)" d="M0 0 C12 -39 65 -39 79 0" />
						<path transform="translate(650 523) scale(.86 1)" d="M0 0 C12 -39 65 -39 79 0" />
					</g>
				</g>
			</g>
		</svg>
	);
}
