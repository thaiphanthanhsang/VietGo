// Bộ ảnh MINH HOẠ theo loại địa điểm, dùng khi địa điểm chưa có ảnh thật. Tất cả lấy từ Wikimedia Commons với giấy phép
// tự do; luôn hiển thị nhãn "Minh họa" kèm tác giả và giấy phép. Một số loại tạm dùng ảnh gần nghĩa
// (chợ/điểm tham quan → phố đèn lồng; trung tâm thương mại/bar → phố đêm).
export type Illustration = { file: string; credit: string; license: string };

export const ILLUSTRATION_SETS: Record<string, Illustration[]> = {
  pho: [
    {
      file: 'File:Pho Vietnamese noodle soup in Ho Chi Minh City, Vietnam.jpg',
      credit: 'Vyacheslav Argenberg',
      license: 'CC BY 4.0',
    },
    {
      file: 'File:Beef noodle soup (Phở bò) - Pho Hanoi Authentic 2024-12-01.jpg',
      credit: 'Andy Li',
      license: 'CC0',
    },
  ],
  food: [
    {
      file: 'File:Cơm tấm bì chả.jpg',
      credit: 'Vietcuongdao',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Noodle Bowl for Lunch (Unsplash).jpg',
      credit: 'Tran Mau Tri Tam',
      license: 'CC0',
    },
    {
      file: 'File:Pho Vietnamese noodle soup in Ho Chi Minh City, Vietnam.jpg',
      credit: 'Vyacheslav Argenberg',
      license: 'CC BY 4.0',
    },
  ],
  cafe: [
    { file: 'File:Ca Phe Sua Da.jpg', credit: 'Clarin', license: 'CC BY 2.5' },
    {
      file: 'File:Vietnamese Coffee in Da Lat.jpg',
      credit: 'Frank Fox',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Vietnamese coffee brewing with metal filter.jpg',
      credit: 'HungryHuy',
      license: 'CC BY 2.0',
    },
  ],
  banhmi: [
    {
      file: 'File:Banh mi PaMi 1.jpg',
      credit: 'Hồ Trọng Ba',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Special Baguette (Bánh mì) - Banh Mi Ancient Saigon 2024-12-20.jpg',
      credit: 'Andy Li',
      license: 'CC0',
    },
  ],
  night: [
    {
      file: 'File:Bui Vien Street, Ho Chi Minh City, at night, 2023 (05).jpg',
      credit: 'Bahnfrend',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Bui Vien Street, Ho Chi Minh City, at night, 2023 (07).jpg',
      credit: 'Bahnfrend',
      license: 'CC BY-SA 4.0',
    },
  ],
  karaoke: [
    {
      file: 'File:Karaoke in Nha Trang.jpg',
      credit: 'Christophe95',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Yakata Karaoke Lounge 20160405.jpg',
      credit: '玄史生',
      license: 'CC0',
    },
  ],
  park: [
    {
      file: 'File:Parque Tao Dan, Ciudad Ho Chi Minh, Vietnam, 2013-08-15, DD 02.JPG',
      credit: 'Diego Delso',
      license: 'CC BY-SA 3.0',
    },
    {
      file: 'File:Parque Tao Dan, Ciudad Ho Chi Minh, Vietnam, 2013-08-15, DD 05.JPG',
      credit: 'Diego Delso',
      license: 'CC BY-SA 3.0',
    },
  ],
  cinema: [
    {
      file: 'File:Columbia City Cinema main hall.jpg',
      credit: 'Joe Mabel',
      license: 'CC BY-SA 3.0',
    },
  ],
  beach: [
    {
      file: 'File:Nha Trang Beach 10.jpg',
      credit: 'Christophe95',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Nha Trang Beach 7.jpg',
      credit: 'Christophe95',
      license: 'CC BY-SA 4.0',
    },
  ],
  nature: [
    {
      file: 'File:Coast of Nha Trang, Vietnam. June 2025.jpg',
      credit: 'Rayrayokocha',
      license: 'CC BY 4.0',
    },
  ],
  sights: [
    {
      file: 'File:Lanterns in Hoi An 3.jpg',
      credit: 'Christophe95',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Lanterns in Hoi An 5.jpg',
      credit: 'Christophe95',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Lanterns in Hoi An 2.jpg',
      credit: 'Christophe95',
      license: 'CC BY-SA 4.0',
    },
  ],
  hotel: [
    {
      file: 'File:Bed in hotel room 2.jpg',
      credit: 'Kurt Kaiser',
      license: 'CC0',
    },
  ],
};
