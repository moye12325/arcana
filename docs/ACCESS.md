# ARCANA 访问说明

## 当前可直接访问的地址

当前开发服务器监听在 `0.0.0.0:3000`，系统防火墙已放行 `3000/tcp`。

如果你的 Windows 机器和这台 Linux 机器网络可互通，直接访问：

```text
http://10.10.0.14:3000
```

占卜页：

```text
http://10.10.0.14:3000/reading
```

## 如果直连失败

优先检查：

- Windows 是否能 `ping 10.10.0.14`
- 两台机器是否在同一局域网或同一可路由网段
- 中间是否还有云防火墙 / 安全组没有放行 `3000`

如果不能直连，使用 SSH 本地隧穿。

## Windows SSH 隧穿

### PowerShell

```powershell
ssh -N -L 3000:127.0.0.1:3000 ubuntu@10.10.0.14
```

执行后，在 Windows 浏览器打开：

```text
http://127.0.0.1:3000
```

### 批处理脚本

仓库里已提供：

- `scripts/windows/open-arcana-tunnel.ps1`
- `scripts/windows/open-arcana-tunnel.bat`

你只需要把脚本拷到 Windows 上运行，或者按里面的命令直接执行。

## 注意

- 隧穿依赖这台机器的 `22/tcp` 可达
- 默认用户名写的是 `ubuntu`，如果你的登录用户不是这个，需要改脚本
- 当前是开发服务器，窗口关闭或进程退出后访问会中断
