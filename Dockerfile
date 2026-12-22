# MAKIBOT DOCKERFILE 🤖
# made with ❤️ by your friends at makigas

FROM node:20-alpine
RUN mkdir /makibot
WORKDIR /makibot

ARG VERSION_TAG
ENV VERSION_TAG=${VERSION_TAG}

# Server dependencies
RUN apk add --no-cache --update dumb-init

# Add source code
ADD . .

ENV PNPM_HOME=/opt/pnpm
ENV PATH="${PNPM_HOME}/bin:${PATH}"
RUN wget -O /tmp/install-pnpm.sh https://get.pnpm.io/install.sh && \
    PNPM_VERSION=12.29.0 PNPM_NO_MODIFY_PATH=1 sh /tmp/install-pnpm.sh && \
    rm /tmp/install-pnpm.sh

RUN apk add --virtual build-deps --no-cache --update python3 build-base && \
    pnpm install --frozen-lockfile --store-dir /tmp/pnpm-store && \
    pnpm run build && \
    pnpm install --prod --frozen-lockfile --store-dir /tmp/pnpm-store && \
    rm -rf /tmp/pnpm-store && \
    apk del build-deps

# Run from the package so the database loader can find its SQL schemas.
WORKDIR /makibot/packages/bot

# Set entrypoint
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/cmd/makibotd.js"]
