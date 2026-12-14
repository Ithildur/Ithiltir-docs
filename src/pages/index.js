import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';

const guides = [
  {
    title: ['部署与接入', 'Deployment'],
    links: [
      ['Install/DashLinux', '安装 Dash', 'Install Dash'],
      ['Install/NodeRollout', '接入更多节点', 'Enroll more nodes'],
      ['Install/Upgrade', '升级 Dash', 'Upgrade Dash'],
      ['Install/ReverseProxy', '配置反向代理', 'Configure a reverse proxy'],
    ],
  },
  {
    title: ['配置与运维', 'Configuration and operations'],
    links: [
      ['Config/Alerts', '设置告警规则', 'Configure alerts'],
      ['Config/Themes', '自定义看板', 'Customize the dashboard'],
      ['Operations/BackupRestore', '备份与恢复', 'Back up and restore'],
      ['Operations/Troubleshooting', '排查上报故障', 'Troubleshoot reporting'],
    ],
  },
  {
    title: ['开发与参考', 'Development'],
    links: [
      ['Reference/DashAPI', 'Dash HTTP API', 'Dash HTTP API'],
      ['Reference/NodeCLI', 'Node 命令行', 'Node CLI'],
      ['Guides/SourceDevelopment', '从源码运行', 'Run from source'],
      ['Guides/ThemeAuthoring', '编写主题', 'Build a theme'],
    ],
  },
];

export default function Home() {
  const {i18n: {currentLocale}, siteConfig} = useDocusaurusContext();
  const english = currentLocale === 'en';
  const title = english ? 'Documentation' : '文档';
  const description = english
    ? 'Ithiltir is a self-hosted server monitor. Track several machines in Dash or run Node on its own for a local view.'
    : 'Ithiltir 是一套自托管服务器监控系统。用 Dash 集中查看多台主机的指标，或单独运行 Node 查看本机状态。';
  const preview = useBaseUrl(`img/dashboard-${english ? 'en' : 'zh'}.jpg`);
  return (
    <Layout title={title} description={description}>
      <main className="docsHome">
        <header className="docsHome__intro">
          <div>
            <h1>{siteConfig.title} {title}</h1>
            <p>{description}</p>
            <div className="docsHome__actions">
              <Link className="button button--primary" to="docs/QuickStart">
                {english ? 'Quick start' : '快速开始'} <span aria-hidden="true">→</span>
              </Link>
              <Link to="docs/Node/Local">{english ? 'Run Node locally' : 'Node 本地模式'}</Link>
            </div>
          </div>
          <a className="docsHome__preview" href="https://demo.ithiltir.dev/">
            <figure>
              <img src={preview} width="1920" height="1200" alt={english ? 'Node metrics in Ithiltir Dash' : 'Ithiltir Dash 的节点指标看板'} />
              <figcaption>{english ? 'Live demo' : '打开在线演示'} <span aria-hidden="true">↗</span></figcaption>
            </figure>
          </a>
        </header>
        <div className="docsHome__topics">
          {guides.map(({title: labels, links}) => (
            <section key={labels[1]}>
              <h2>{labels[english ? 1 : 0]}</h2>
              <ul>{links.map(([slug, zh, en]) => (
                <li key={slug}><Link to={`docs/${slug}`}>{english ? en : zh}</Link></li>
              ))}</ul>
            </section>
          ))}
        </div>
        <div className="docsHome__links">
          <Link to="docs">{english ? 'Documentation index' : '文档索引'} <span aria-hidden="true">→</span></Link>
          <Link to="docs/ReleaseNotes">{english ? 'Release notes' : '版本说明'} <span aria-hidden="true">→</span></Link>
        </div>
      </main>
    </Layout>
  );
}
