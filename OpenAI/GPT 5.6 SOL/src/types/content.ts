export type NavigationLink = {
  readonly label: string
  readonly href: string
}

export type AboutDecoration = {
  readonly src: string
  readonly alt: string
  readonly className: string
  readonly delay: number
  readonly x: number
}

export type Service = {
  readonly name: string
  readonly description: string
}

export type Project = {
  readonly name: string
  readonly category: string
  readonly images: readonly [string, string, string]
}
