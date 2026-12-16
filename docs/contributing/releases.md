---
slug: /Releases
---

# 发布版本

Ithiltir 和 Ithiltir-node 都使用严格 SemVer。

## 版本格式

```text
MAJOR.MINOR.PATCH[-PRERELEASE][+BUILD]
```

规则：

- 不使用 `v` 前缀。
- `x.x.x` 或 `x.x.x+build` 是普通发布。
- `x.x.x-rc.1` 或 `x.x.x-rc.1+build` 是预发布。
- CI 和构建脚本会拒绝非法 SemVer tag。

## Dash 打包节点版本

Dash 发布包会携带 Ithiltir-node 资产。打包时可以显式指定：

```bash
bash scripts/package.sh --version 0.4.0 --node-version 0.3.0 --with-pve -o release -t linux/amd64 --tar-gz
```

省略 `--node-version` 时，脚本从 `https://github.com/Ithildur/Ithiltir-node.git` 取最新兼容 tag：

- Dash 普通发布使用 node 普通发布。
- Dash 预发布构建会在 node 最新预发布和最新发布中选择更新的一个。
- 没有 node 预发布时回退到最新发布。

本地节点资产必须配合 `--node-version` 或 `ITHILTIR_NODE_VERSION`：

```bash
bash scripts/package.sh \
  --version 0.4.0 \
  --node-version 0.3.0 \
  --with-pve \
  --node-local \
  -o release \
  -t linux/amd64 \
  --tar-gz
```

## Release asset 命名

Ithiltir-node GitHub Release 使用裸二进制：

```text
Ithiltir-node-linux-amd64
Ithiltir-node-linux-arm64
Ithiltir-node-macos-arm64
Ithiltir-node-windows-amd64.exe
Ithiltir-node-windows-arm64.exe
Ithiltir-runner-windows-amd64.exe
Ithiltir-runner-windows-arm64.exe
Ithiltir-pve-cache-linux-amd64
Ithiltir-pve-cache-linux-arm64
```

Windows 保留 `.exe`，checksums 单独上传。

Dash 发布包命名：

```text
Ithiltir_dash_<os>_<arch>.tar.gz
Ithiltir_dash_<os>_<arch>.zip
```

Dash 发布包包含：

- `release.env`。
- `bin/dash`。
- `tools/migrate-legacy`，用于将 `0001`～`0012` 的旧库迁移到 `0013`。
- `configs/config.example.yaml`。
- `dist/index.html` 和 `dist/theme-bootstrap.js`。
- `install_dash_linux.sh`。
- `update_dash_linux.sh`。
- 5 个 Node 二进制和 2 个 Windows runner。
- 两个 Linux PVE helper，以及 `deploy/linux/pve-cache.env`。

Node 安装脚本嵌入 `bin/dash`。启动 Dash 后，客户端通过 `/deploy/linux/install.sh`、`/deploy/macos/install.sh` 或 `/deploy/windows/install.ps1` 下载对应脚本。

发布格式 v1 的 `release.env` 包含 Dash 版本、Node 版本、目标 OS/arch 和 7 个 Node/runner 资产的 SHA-256。候选 `bin/dash` 必须报告与 manifest 一致的 Dash 和 Node 版本。

发布包只包含 `configs/config.example.yaml`，不得包含 `config.local.yaml`、本机凭据或通知配置密钥。

发布包里的安装脚本负责首次安装。新装默认使用 PostgreSQL 18，已有 PostgreSQL 16 或 17 时沿用原主版本。后续升级按[数据库版本](../installation/upgrade.md#schema-version)选择更新方式。

发布工作流运行 Go 测试、前端检查和构建，再调用打包脚本生成归档。打包脚本根据实际收到的文件生成摘要。受管更新器会拒绝缺少必需文件、包含空的必需文件或版本、摘要不匹配的发布包。

## 发布说明

发布工作流会生成 GitHub Release 正文。普通发布使用上一个普通发布 tag 作为 changelog base；预发布默认使用上一个 SemVer tag。

本地生成：

```bash
scripts/release_notes.sh <version> release-notes.md
```

Ithiltir-node 稳定发布构建可以显式传入发布说明文件：

```bash
./scripts/build.sh --use-git-tag --release --release-notes release-notes.md
```

稳定发布未传 `--release-notes` 时，构建脚本会生成临时发布说明文件。预发布仍按 GoReleaser 默认行为处理。

## Dash 0.4.0 / Node 0.3.0

先发布 Node `0.3.0` 及同版本的两个 Linux PVE helper，再以 `--with-pve` 打包发布 Dash `0.4.0`。发布前验证 `deploy/linux/pve-cache.env` 及两个 helper 的版本和 SHA-256。资产布局见[构建](../guides/build.md)，数据库迁移见[升级](../installation/upgrade.md)。
