from node:lts-alpine
arg GIT_COMMIT=$GIT_COMMIT
run npm i -g corepack && corepack enable
run corepack enable pnpm
workdir /usr/src/app
copy ./package.json ./pnpm-lock.yaml ./
run pnpm ci
copy . .
run pnpm build
entrypoint ["pnpm"]
cmd ["start"]
