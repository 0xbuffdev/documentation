import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { XMark } from "~/components/brand-icons/x-mark";
import { YoutubeMark } from "~/components/brand-icons/youtube-mark";
import { BrandWordmark } from "~/components/brand-wordmark";
import { DEFAULT_DOCS_PATH, docsProductNavigation } from "./docs-navigation";
import { SITE } from "./site";

export function baseOptions(pageUrl = DEFAULT_DOCS_PATH): BaseLayoutProps {
	const product = docsProductNavigation(pageUrl);
	return {
		nav: {
			url: product.url,
			title: (
				<span className="font-display font-bold tracking-tight">
					<BrandWordmark />{" "}
					<span className="text-muted-foreground font-normal">/</span>{" "}
					<span className="font-normal">{product.label}</span>
				</span>
			),
		},
		links: [
			{
				type: "icon",
				label: "X",
				icon: <XMark size={16} />,
				text: "X",
				url: SITE.xUrl,
				external: true,
				secondary: true,
			},
			{
				type: "icon",
				label: "YouTube",
				icon: <YoutubeMark size={16} />,
				text: "YouTube",
				url: SITE.youtubeUrl,
				external: true,
				secondary: true,
			},
		],
		githubUrl: SITE.githubUrl,
	};
}
