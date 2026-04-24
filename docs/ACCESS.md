# ARCANA 访问说明

本文档保留通用的本地与远程访问方式，不包含任何特定机器的内网地址或账号信息。

## 本地开发

启动应用后，默认访问：

```text
http://localhost:3000
```

占卜页：

```text
http://localhost:3000/reading
```

## 远程开发机访问

如果你在另一台机器上启动了 ARCANA，并且该服务监听在远程主机的 `3000` 端口，可以通过以下两种方式访问：

1. 远程主机端口已对你的网络开放，直接访问：

```text
http://<your-server-host>:3000
```

2. 未直接开放时，使用 SSH 本地隧穿。

## Windows SSH 隧穿

### PowerShell

```powershell
ssh -N -L 3000:127.0.0.1:3000 <your-user>@<your-server-host>
```

执行后，在浏览器打开：

```text
http://127.0.0.1:3000
```

### 脚本

仓库里提供了可修改参数的示例脚本：

- `scripts/windows/open-arcana-tunnel.ps1`
- `scripts/windows/open-arcana-tunnel.bat`

## 注意

- 远程访问依赖目标机器的 SSH 可达
- 请把脚本中的主机名和用户名改成你自己的值
- 这是开发访问方案，不适合作为正式生产暴露方式
