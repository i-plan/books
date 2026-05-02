import { useState, useEffect } from 'react';
import { Card, Spin, Typography, Tag, Row, Col, Space, Layout, Flex } from 'antd';
import { FolderOutlined, LinkOutlined } from '@ant-design/icons';
import './App.less';

const { Title, Text } = Typography;
const { Header, Footer, Sider, Content } = Layout;

interface BookmarkNode {
  id: string;
  title: string;
  children?: BookmarkNode[];
  url?: string;
}

interface FlatBookmark {
  id: string;
  title: string;
  url?: string;
  isFolder: boolean;
  path: string[];
}

const flattenBookmarks = (node: BookmarkNode, path: string[] = []): FlatBookmark[] => {
  const currentPath = [...path, node.title];
  const result: FlatBookmark[] = [];
  if (node.url) {
    result.push({
      id: node.id,
      title: node.title,
      url: node.url,
      isFolder: false,
      path: path,
    });
  } else {
    result.push({
      id: node.id,
      title: node.title,
      isFolder: true,
      path: path,
    });

    if (node.children) {
      node.children.forEach(child => {
        result.push(...flattenBookmarks(child, currentPath));
      });
    }
  }

  return result;
};
const headerStyle: React.CSSProperties = {
  textAlign: 'center',
  color: '#fff',
  height: 64,
  paddingInline: 48,
  lineHeight: '64px',
  backgroundColor: '#fff',
};

const contentStyle: React.CSSProperties = {
  textAlign: 'center',
  lineHeight: '120px',
  color: '#fff',
  backgroundColor: '#fff',
  margin: '24px',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
};
const layoutStyle = {
  borderRadius: 8,
  overflow: 'hidden',
  width: '100vw',
  minHeight: '100vh',
};
const siderStyle: React.CSSProperties = {
  textAlign: 'center',
  lineHeight: '120px',
  color: '#fff',
  backgroundColor: '#1677ff',
};
const App = () => {
  const [bookmarks, setBookmarks] = useState<FlatBookmark[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chrome.bookmarks.getTree((bookmarkTreeNodes) => {
      const flatBookmarks: FlatBookmark[] = [];
      bookmarkTreeNodes.forEach(root => {
        flatBookmarks.push(...flattenBookmarks(root));
      });
      setBookmarks(flatBookmarks);
      setLoading(false);
    });
  }, []);

  const handleBookmarkClick = (bookmark: FlatBookmark) => {
    if (!bookmark.isFolder && bookmark.url) {
      chrome.tabs.create({ url: bookmark.url });
    }
  };

  return (
    <Layout style={layoutStyle}>
      <Sider width="25%" style={siderStyle}>
        Sider
      </Sider>
      <Layout>
        <Header style={headerStyle}>
          <Title level={3}>
            书签管理
          </Title>
        </Header>

        <Content style={contentStyle}>
          {loading ? (
            <Flex justify="center" align="center" style={{ minHeight: '100vh' }}>
              <Spin size="large" />
            </Flex>
          ) : (
            <Row gutter={[16, 16]}>
              {bookmarks.map((bookmark) => (
                <Col xs={24} sm={12} md={8} lg={6} xl={4} key={bookmark.id}>
                  <Card
                    hoverable={!bookmark.isFolder}
                    onClick={() => handleBookmarkClick(bookmark)}
                    style={{
                      cursor: bookmark.isFolder ? 'default' : 'pointer',
                      height: '100%',
                    }}
                  >
                    <Space direction="vertical" align="center" style={{ width: '100%' }}>
                      <Text style={{ fontSize: '32px' }}>
                        {bookmark.isFolder ? <FolderOutlined /> : <LinkOutlined />}
                      </Text>
                      <Text
                        strong
                        ellipsis={{ tooltip: bookmark.title }}
                        style={{ fontSize: '14px' }}
                      >
                        {bookmark.title}
                      </Text>
                      {bookmark.path.length > 0 && (
                        <Tag color="blue">
                          {bookmark.path.join(' / ')}
                        </Tag>
                      )}
                      {!bookmark.isFolder && bookmark.url && (
                        <Text
                          type="secondary"
                          ellipsis={{ tooltip: bookmark.url }}
                          style={{ fontSize: '12px' }}
                        >
                          {bookmark.url}
                        </Text>
                      )}
                    </Space>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Content>
      </Layout>
    </Layout>
  );
};

export default App;
