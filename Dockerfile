from node:lts-alpine
run npm i -g corepack
run corepack enable pnpm
workdir /usr/src/app
copy ./package.json ./pnpm-lock.yaml ./
run pnpm ci
copy . .
run pnpm build
arg GIT_COMMIT
env GIT_COMMIT=$GIT_COMMIT
entrypoint ["pnpm"]
cmd ["start"]
