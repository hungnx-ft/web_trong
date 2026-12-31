<script setup lang="ts">
const TAB_SIZE = 9
const { data } = await useAsyncData('home', async () => {
  const { albums, albumsIn, categoryTiles } = await import('../data/albums')
  const tiles = categoryTiles()
  return {
    tiles,
    tabs: [
      { slug: 'new', label: 'Mới nhất', albums: albums.slice(0, TAB_SIZE) },
      ...tiles.map(({ slug, label }) => ({ slug, label, albums: albumsIn(slug).slice(0, TAB_SIZE) })),
    ],
  }
})

const faq = [
  {
    question: 'Gói chụp bao gồm những gì?',
    answer: 'Makeup và làm tóc theo concept, trang phục & phụ kiện của studio, thời gian chụp 1,5–3 giờ tuỳ gói, số ảnh retouch theo gói (Standard / Master / VIP) và toàn bộ file gốc.',
  },
  {
    question: 'Bao lâu thì nhận được ảnh?',
    answer: 'Ảnh gốc gửi trong 24 giờ. Ảnh retouch hoàn thiện trong 5–7 ngày làm việc; gói VIP được ưu tiên 3–5 ngày.',
  },
  {
    question: 'Có cần mang trang phục riêng không?',
    answer: 'Không bắt buộc. Studio có tủ trang phục theo từng concept. Nếu bạn có outfit yêu thích, hãy mang theo – stylist sẽ phối cùng.',
  },
  {
    question: 'Đặt lịch và đặt cọc như thế nào?',
    answer: 'Nhắn Zalo hoặc Messenger để chọn concept và giờ chụp. Cọc 30% để giữ lịch, có thể dời lịch miễn phí trước 48 giờ.',
  },
  {
    question: 'Có chụp nhóm, gia đình đông người không?',
    answer: 'Có. Gói Family áp dụng tối đa 6 người, từ người thứ 7 phụ thu theo bảng giá. Studio có không gian rộng cho ảnh nhóm.',
  },
]

const description = 'Studio chụp ảnh đi đầu tại Hà Nội trong những concept độc đáo và sáng tạo. Tại Châu Nguyễn Jr Studio, chúng tôi nhận chụp ảnh thời trang, chụp ảnh mẹ bầu, chụp ảnh gia đình, chụp ảnh sinh nhật.'
useSeoMeta({
  title: 'Studio chụp ảnh concept tại Hà Nội',
  description,
  ogTitle: 'Chau Nguyen JR Studio',
  ogDescription: description,
  ogImage: 'https://chaunguyenjrstudio.com/wp-content/uploads/2022/11/CN-2.png',
})
</script>

<template>
  <main v-if="data" id="content" class="cnjr-main">
    <HomeHero />
    <section class="cnjr-mq" aria-label="Album của studio">
      <HomeTiles :tiles="data.tiles" variant="marquee" />
    </section>

    <section id="about" class="sec">
      <div class="wrap intro">
        <div class="pic rv l z">
          <img src="https://chaunguyenjrstudio.com/wp-content/uploads/2024/05/CN_5-683x1024.jpg" alt="Châu Nguyễn – Founder &amp; Photographer" width="683" height="1024" loading="lazy">
          <div class="tag"><b>Châu Nguyễn</b><span>Founder &amp; Photographer</span></div>
        </div>
        <div class="rv r flow">
          <p class="eyebrow">Về chúng tôi</p>
          <h2>We don’t just take photos – <em>we tell stories with light</em></h2>
          <p>Studio đi đầu tại Hà Nội trong những concept độc đáo và sáng tạo. Chúng tôi không chụp theo khuôn: mỗi buổi chụp được xây dựng từ tính cách của bạn – từ ánh sáng, bối cảnh, trang phục đến cách hậu kỳ – để bức ảnh cuối cùng thật sự là bạn, ở phiên bản đẹp nhất.</p>
          <p>Dịch vụ trọn gói: chụp ảnh, quay phim, trang điểm, làm tóc, và đào tạo nhiếp ảnh cho người mới bắt đầu.</p>
          <div class="stats stg">
            <div><b>1<i>.</i>200<i>+</i></b><span>bộ ảnh đã thực hiện</span></div>
            <div><b>18</b><span>dòng concept riêng</span></div>
            <div><b>4<i>.</i>9<i>★</i></b><span>đánh giá khách hàng</span></div>
          </div>
        </div>
      </div>
    </section>

    <section id="services" class="sec cats">
      <div class="wrap">
        <SectionHead eyebrow="Concept" title="Chọn phong cách của bạn">
          <p class="lead rv d2">Mỗi dòng concept có bối cảnh, ánh sáng và stylist riêng – rê chuột vào để dừng lại xem.</p>
        </SectionHead>
        <div class="strip rv"><HomeTiles :tiles="data.tiles" variant="strip" /></div>
      </div>
    </section>

    <section id="albums" class="sec">
      <div class="wrap">
        <SectionHead eyebrow="Thư viện ảnh" title="Album mới nhất" />
        <HomeAlbums :tabs="data.tabs" />
      </div>
    </section>

    <section class="sec why">
      <div class="wrap">
        <SectionHead eyebrow="Vì sao chọn chúng tôi" title="Ba điều bạn nhận được" />
        <div class="items stg">
          <div class="it">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20l4-1 10-10-3-3L5 16l-1 4zM13 8l3 3" /></svg>
            <h3>Concept độc quyền</h3>
            <p>18 dòng concept do studio tự xây dựng, cập nhật theo mùa và xu hướng – không trùng lặp với nơi khác.</p>
          </div>
          <div class="it">
            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0113 0M16 4a3.5 3.5 0 010 7M21.5 20a6.5 6.5 0 00-5-6.3" /></svg>
            <h3>Ê-kíp trọn gói</h3>
            <p>Makeup, làm tóc, stylist trang phục và photographer đồng hành từ lúc bước vào đến khi nhận ảnh. Bạn chỉ cần đến.</p>
          </div>
          <div class="it">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h18v13H3zM7 22h10M12 18v4M7 9l3 3 2-2 5 5" /></svg>
            <h3>Hậu kỳ chuẩn tạp chí</h3>
            <p>Retouch tự nhiên, giữ nét riêng của bạn. Ảnh giao đúng hẹn, file gốc chất lượng cao kèm bản in tuỳ gói.</p>
          </div>
        </div>
      </div>
    </section>

    <HomeAcademy />

    <section id="feedback" class="sec fb-sec">
      <div class="wrap fb">
        <div class="rv">
          <span class="eyebrow">Feedback khách hàng</span>
          <div class="mask"><h2 class="h2">Khách nói gì sau buổi chụp</h2></div>
        </div>
        <div class="fb-body">
          <div class="quote rv l">
            <p>“Nhớ xem hết video nếu mọi người đang có ý định chụp ảnh concept nhaaa”</p>
            <cite>— @quynhiu.oi · khách chụp tại studio</cite>
          </div>
        </div>
      </div>
    </section>

    <section id="tiktok" class="sec tk">
      <div class="wrap flow">
        <SectionHead eyebrow="TikTok" title="Hậu trường mỗi tuần">
          <div class="tk-follow rv d2">
            <div class="av">♪</div>
            <div><b>@tiemanhchaunguyenjr</b><span>Châu Nguyễn Jr Studio · Xem thêm trên TikTok</span></div>
            <a class="btn" href="https://www.tiktok.com/@tiemanhchaunguyenjr" target="_blank" rel="noopener">Theo dõi</a>
          </div>
        </SectionHead>
      </div>
    </section>

    <section id="faq" class="sec">
      <div class="wrap faq">
        <div class="rv l">
          <span class="eyebrow">Câu hỏi thường gặp</span>
          <div class="mask"><h2 class="h2">Trước khi đặt lịch</h2></div>
          <p class="lead">Chưa thấy câu trả lời? Nhắn Zalo <b>094 819 0585</b>, studio phản hồi trong giờ mở cửa.</p>
        </div>
        <div class="stg faq-list">
          <details v-for="(item, index) in faq" :key="item.question" :open="index === 0">
            <summary>{{ item.question }}</summary>
            <p>{{ item.answer }}</p>
          </details>
        </div>
      </div>
    </section>

    <section id="book" class="band">
      <!-- Placeholder photo until the studio supplies one. -->
      <div class="bgimg" style="background-image:url(https://chaunguyenjrstudio.com/wp-content/uploads/2026/03/dbcb125a17c0999ec0d1-1536x768.jpg)" />
      <div class="wrap">
        <div class="in rv l">
          <span class="eyebrow">Đặt lịch</span>
          <h2>Hãy để chúng tôi lưu giữ <em>thanh xuân</em> của bạn</h2>
          <p>Chọn concept, chọn giờ – phần còn lại để ê-kíp lo.</p>
          <div class="acts">
            <a class="btn solid" href="https://zalo.me/0948190585" target="_blank" rel="noopener">Nhắn Zalo đặt lịch</a>
            <a class="btn" href="tel:0948190585">Gọi 094 819 0585</a>
          </div>
        </div>
      </div>
    </section>
    <HomeDots />
  </main>
</template>
