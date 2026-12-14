---
slug: /QuickStart
---

# 快速开始

在[支持的 Linux 发行版](../installation/requirements.md)上安装 Dash，接入第一台 Linux 节点。安装需要 systemd 和管理员权限，节点需能访问 Dash。只查看本机指标可使用 [Node 本地模式](../components/node/local.md)。

## 1. 安装 Dash

### 下载发布包 {/* #1-下载-dash-发布包 */}

下载最新稳定版。x86_64 主机使用 `amd64`，ARM64 主机改用 `ARCH=arm64`。已有实例请按[升级步骤](../installation/upgrade.md)操作。

```bash
ARCH=amd64
curl -fL -o "Ithiltir_dash_linux_${ARCH}.tar.gz" \
  "https://github.com/Ithildur/Ithiltir/releases/latest/download/Ithiltir_dash_linux_${ARCH}.tar.gz"
```

### 运行安装脚本 {/* #2-解压并安装-dash */}

```bash
tar -xzf "Ithiltir_dash_linux_${ARCH}.tar.gz"
cd Ithiltir-dash
sudo bash install_dash_linux.sh --lang zh --service-manager=systemd
```

按提示设置管理员密码和 `app.public_url`。安装器会检查 PostgreSQL、TimescaleDB 和 Redis，并执行数据库迁移。

生产环境使用 HTTPS 根地址（如 `https://dash.example.com`），通过 [Nginx 或 Caddy](../installation/reverse-proxy.md) 转发到 Dash。`http://IP:端口` 仅用于本机或临时内网测试。

## 2. 接入第一台节点

### 在 Dash 中创建节点 {/* #3-创建节点 */}

打开 `https://dash.example.com/login`，用安装时设置的密码登录。在「节点概览」新增节点，复制对应系统的部署命令。命令包含这台节点的上报密钥。

### 在节点上运行安装脚本 {/* #4-安装-linux-节点 */}

在目标主机执行复制的命令。以 [Linux](../installation/node-linux.md) 为例，将域名和 `<node-secret>` 换成实际值。

```bash
curl -fsSL https://dash.example.com/deploy/linux/install.sh -o install_node.sh
sudo bash install_node.sh dash.example.com 443 '<node-secret>' --require-https
```

Node 默认向 `/api/node/metrics` 上报指标。其他平台见 [macOS](../installation/node-macos.md) 和 [Windows](../installation/node-windows.md)。

## 3. 验证上报 {/* #5-验证 */}

在看板找到新节点。状态为「在线」且 CPU 和内存已有读数，说明上报成功。若节点仍然离线，在使用 systemd 的节点上检查服务和日志。

```bash
systemctl status ithiltir-node
journalctl -u ithiltir-node -f
```

[排查上报故障](../operations/troubleshooting.md) · [生产部署检查清单](../installation/production-deployment.md) · [Dash 配置](../configuration/dash.md)

## 其他安装方式 {/* #源码快速验证 */}

[安装指定版本](../installation/dash-linux.md#安装) · [从源码运行](../guides/source-development.md)
