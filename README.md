# Kubeconfig Viewer

![Bun](https://img.shields.io/badge/Bun-%23000000.svg?style=flat&logo=bun&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-black?style=flat&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-%233178C6.svg?style=flat&logo=typescript&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

A local web app to view, rename, and delete Kubernetes contexts from your `~/.kube/config` file. Built for managing clusters with long ARN-style names without hand-editing YAML.

![Kubeconfig Viewer Screenshot](screenshot.png)

- **Edit** context names — rename long ARN-style names to something readable
- **Delete** contexts — removes the context and cleans up orphaned cluster/user entries
- **Validate** the config file — checks for syntax errors, broken references, and duplicates

## Features

- View all contexts with cluster name, region, and active status
- Rename contexts (suggests short names extracted from ARNs)
- Delete contexts with automatic cleanup of orphaned cluster/user entries
- Automatic backup before every change (`~/.kube/config.backup.<timestamp>`)

## Prerequisites

- [Bun](https://bun.sh) (v1.0+)
- A valid kubeconfig at `~/.kube/config` (or set the `KUBECONFIG` env var)

## Installation

```bash
git clone https://github.com/your-username/kube-context-viewer.git
cd kube-context-viewer
bun install
```

## Usage

Start the development server:

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.


## Tech Stack

- [Next.js](https://nextjs.org) (App Router)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [js-yaml](https://github.com/nodeca/js-yaml)

## Contributing

PRs are welcome! If you have ideas for improvements or find a bug, feel free to open an issue or submit a pull request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/my-feature`)
3. Commit your changes (`git commit -m 'Add my feature'`)
4. Push to the branch (`git push origin feature/my-feature`)
5. Open a Pull Request

## License

MIT
