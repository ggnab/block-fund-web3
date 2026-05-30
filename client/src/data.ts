import { Campaign, WalletAccount } from './types';

export const ETH_PRICE_USD = 3254.80;

export const INITIAL_ACCOUNTS: WalletAccount[] = [
  {
    address: '0x71C6BA4d933303c15dDeD47D68a18a5A29063a92',
    label: 'Tài khoản chính (Chủ dự án)',
    balance: 12.45,
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
  },
  {
    address: '0xF9D2b93C77bA8e390c58A59C20D3289067b8742A',
    label: 'Nhà đầu tư Alpha',
    balance: 45.20,
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80',
  },
  {
    address: '0x3Be8Bda5aA9eA59eC58A5E9C5874DcbB19572421',
    label: 'Quỹ Cộng Đồng Web3',
    balance: 120.00,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
  },
  {
    address: '0x8C1d52F8Eb3b6A9741e57C08512Cae31671F5521',
    label: 'Người dùng Thử nghiệm',
    balance: 0.85,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
  }
];

// Seed initial campaigns with fully populated realistic data (donators, dates, descriptions)
export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'campaign-1',
    owner: '0x71C6BA4d933303c15dDeD47D68a18a5A29063a92',
    title: 'Hệ thống điện Mặt trời GreenGrid cho vùng cao',
    description: 'Dự án GreenGrid nhằm mục tiêu cung cấp và lắp đặt hệ thống pin năng lượng mặt trời micro-grid bền vững cho 3 ngôi làng chưa có điện lưới tại Hà Giang. Toàn bộ thông tin thu chi được minh bạch thông qua hợp đồng thông minh. Dự án sẽ mua thiết bị chất lượng cao, có thể lưu trữ và phân phối năng lượng liên tục 18 giờ mỗi ngày.',
    target: 15.0,
    deadline: Date.now() + 15 * 24 * 60 * 60 * 1000, // 15 days in future
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800',
    amountCollected: 11.25,
    withdrawn: false,
    donators: [
      {
        id: 'don-1-1',
        donator: '0xF9D2b93C77bA8e390c58A59C20D3289067b8742A',
        amount: 5.0,
        timestamp: Date.now() - 3 * 24 * 60 * 60 * 1000,
      },
      {
        id: 'don-1-2',
        donator: '0x3Be8Bda5aA9eA59eC58A5E9C5874DcbB19572421',
        amount: 6.25,
        timestamp: Date.now() - 1 * 24 * 60 * 60 * 1000,
      }
    ]
  },
  {
    id: 'campaign-2',
    owner: '0xF9D2b93C77bA8e390c58A59C20D3289067b8742A',
    title: 'Nền tảng Tài chính vi mô DeFi cho hợp tác xã nông nghiệp',
    description: 'Phát triển bộ giao diện và hợp tác xã tự trị (DAO) để các người nông dân nước đang phát triển tiếp cận tín dụng xanh với lãi suất cực thấp trực tiếp từ ví Web3 của họ. Vốn tài trợ sẽ dùng để kiểm tra bảo mật (Smart Contract Audit) và khởi động quỹ thanh khoản ban đầu.',
    target: 25.0,
    deadline: Date.now() + 45 * 24 * 60 * 60 * 1000, // 45 days in future
    image: 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?auto=format&fit=crop&q=80&w=800',
    amountCollected: 18.5,
    withdrawn: false,
    donators: [
      {
        id: 'don-2-1',
        donator: '0x71C6BA4d933303c15dDeD47D68a18a5A29063a92',
        amount: 8.5,
        timestamp: Date.now() - 4 * 24 * 60 * 60 * 1000,
      },
      {
        id: 'don-2-2',
        donator: '0x3Be8Bda5aA9eA59eC58A5E9C5874DcbB19572421',
        amount: 10.0,
        timestamp: Date.now() - 2 * 24 * 60 * 60 * 1000,
      }
    ]
  },
  {
    id: 'campaign-3',
    owner: '0x3Be8Bda5aA9eA59eC58A5E9C5874DcbB19572421',
    title: 'Khóa học Lập trình Web3 & Solidity miễn phí cho học sinh',
    description: 'Một chương trình đào tạo trực tuyến hoàn toàn miễn phí kéo dài 6 tháng nhằm trang bị kỹ năng viết Smart Contract và xây dựng Frontends cho 500 sinh viên tại các quốc gia Đông Nam Á. Toàn bộ tiền tài trợ được chuyển đổi trực tiếp thành học bổng và quỹ trao giải hackathon cuối kỳ.',
    target: 8.0,
    deadline: Date.now() - 2 * 24 * 60 * 60 * 1000, // Expired 2 days ago (Target was met - Successful!)
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=800',
    amountCollected: 9.5,
    withdrawn: false,
    donators: [
      {
        id: 'don-3-1',
        donator: '0x71C6BA4d933303c15dDeD47D68a18a5A29063a92',
        amount: 4.5,
        timestamp: Date.now() - 10 * 24 * 60 * 60 * 1000,
      },
      {
        id: 'don-3-2',
        donator: '0xF9D2b93C77bA8e390c58A59C20D3289067b8742A',
        amount: 5.0,
        timestamp: Date.now() - 8 * 24 * 60 * 60 * 1000,
      }
    ]
  },
  {
    id: 'campaign-4',
    owner: '0x8C1d52F8Eb3b6A9741e57C08512Cae31671F5521',
    title: 'Vệ tinh Mini giám sát Rác thải Đại dương (OrbitalEye)',
    description: 'Chế tạo và phóng vệ tinh Cubesat cỡ nhỏ trang bị ống kính quang phổ độ phân giải tầm trung để liên tục rà soát và định vị các mảng rác nhựa trôi dạt tại Thái Bình Dương. Do chi phí phần cứng cao, nếu dự án không đạt đủ mục tiêu tài trợ, toàn bộ khoản quỹ sẽ được hoàn trả đầy đủ cho cộng đồng.',
    target: 50.0,
    deadline: Date.now() - 5 * 24 * 60 * 60 * 1000, // Expired 5 days ago (Target NOT met - Failed!)
    image: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&q=80&w=800',
    amountCollected: 12.0,
    withdrawn: false,
    donators: [
      {
        id: 'don-4-1',
        donator: '0xF9D2b93C77bA8e390c58A59C20D3289067b8742A',
        amount: 7.0,
        timestamp: Date.now() - 12 * 24 * 60 * 60 * 1000,
      },
      {
        id: 'don-4-2',
        donator: '0x3Be8Bda5aA9eA59eC58A5E9C5874DcbB19572421',
        amount: 5.0,
        timestamp: Date.now() - 9 * 24 * 60 * 60 * 1000,
      }
    ]
  }
];
