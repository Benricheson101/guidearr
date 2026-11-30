from node:lts-alpine
run npm i -g corepack && corepack enable
run corepack enable pnpm
workdir /usr/src/app
copy ./package.json ./pnpm-lock.yaml ./
run pnpm ci
copy . .
run ls && pnpm build
entrypoint ["pnpm"]
cmd ["start"]
