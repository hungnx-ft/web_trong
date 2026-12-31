<script setup lang="ts">
const courses = [
  {
    style: 'c-light',
    tag: 'Private Master Class · 3 ngày',
    title: 'Master Lighting & Color Grading',
    points: [
      'Làm chủ ánh sáng studio: modifier, đèn liên tục + flash, gel màu, gobo cho ảnh beauty & thương mại',
      'Hậu kỳ: color grading với CaptureOne, tách lớp da (Frequency Separation), blend tông Hàn – Douyin',
      'Thực chiến 6–8 layout cùng ê-kíp, đã gồm makeup và mẫu',
    ],
    fee: '15.000.000đ',
    brochure: 'https://chaunguyenjrstudio.com/wp-content/themes/cnjr/assets/img/academy-lighting.jpg',
  },
  {
    style: 'hot c-zero',
    badge: 'Lộ trình đầy đủ',
    tag: 'Pro Class · 3–6 tháng',
    title: 'Từ Zero đến Chủ Studio',
    subtitle: 'From Zero to Master',
    points: [
      '4 giai đoạn: nền tảng máy ảnh & phần mềm → làm chủ ánh sáng, tâm lý khách → định hình phong cách → portfolio & vận hành studio',
      'Sử dụng studio, đèn và thiết bị của Châu Nguyễn Jr trong suốt khoá học',
      'Chứng nhận tốt nghiệp, cơ hội làm việc tại studio',
    ],
    fee: '50.000.000đ',
    brochure: 'https://chaunguyenjrstudio.com/wp-content/themes/cnjr/assets/img/academy-zero.jpg',
  },
  {
    style: 'c-coach',
    tag: 'Private Master Class · 5 ngày',
    title: 'Coaching 1:1 nâng cao',
    points: [
      'Kèm riêng 1:1: lighting, kéo màu CaptureOne, làm da Photoshop – thực hành 1–2 layout với mẫu mỗi ngày',
      'Sửa lỗi trực tiếp trên file thực hành, giải đáp mọi thắc mắc',
      'Chia sẻ cách xây dựng profile, thương hiệu cá nhân và quy trình làm việc của studio',
    ],
    fee: '30.000.000đ',
    brochure: 'https://chaunguyenjrstudio.com/wp-content/themes/cnjr/assets/img/academy-coaching.jpg',
  },
]
const perks = [
  ['∞', 'Hỗ trợ trọn đời sau khoá học'],
  ['◫', 'Sở hữu 1 bộ portfolio cao cấp'],
  ['⚙', 'Tặng preset CaptureOne “Signature”'],
  ['☆', 'Workshop miễn phí hoặc giảm 50%'],
  ['▣', 'Dùng studio & thiết bị cao cấp'],
  ['✓', 'Chứng nhận tốt nghiệp · cơ hội làm việc'],
]
</script>

<template>
  <section id="academy" class="sec academy">
    <div class="wrap flow">
      <SectionHead eyebrow="Châu Nguyễn Academy" title="Học nhiếp ảnh cùng Châu Nguyễn Jr">
        <div class="ac-quote rv d2">
          <p>“Tôi không chỉ dạy bạn cách chụp một tấm ảnh đẹp, tôi còn dạy bạn cách vận hành một sự nghiệp nhiếp ảnh bền vững.”</p>
          <cite>— Châu Nguyễn Jr</cite>
        </div>
      </SectionHead>
      <div class="courses stg">
        <div v-for="(course, index) in courses" :key="course.title" class="course" :class="course.style" :data-badge="course.badge">
          <div class="pic-ic">
            <svg v-if="index === 0" aria-hidden="true" viewBox="0 0 48 48"><circle cx="24" cy="20" r="8" /><path d="M24 4v4M24 32v4M8 20h4M36 20h4M12.7 8.7l2.8 2.8M32.5 28.5l2.8 2.8M12.7 31.3l2.8-2.8M32.5 11.5l2.8-2.8" /><path class="fill" d="M16 42h16l-2-6H18z" /></svg>
            <svg v-else-if="index === 1" aria-hidden="true" viewBox="0 0 48 48"><path d="M8 40V18l16-10 16 10v22" /><path d="M8 40h32M18 40V28h12v12" /><path class="fill" d="M24 5l1.5 3 3.3.5-2.4 2.3.6 3.3L24 12.5l-3 1.6.6-3.3-2.4-2.3 3.3-.5z" /></svg>
            <svg v-else aria-hidden="true" viewBox="0 0 48 48"><circle cx="17" cy="15" r="6" /><circle cx="33" cy="17" r="5" /><path d="M5 40a12 12 0 0 1 24 0M25 40a10 10 0 0 1 18 0" /><path class="fill" d="M40 6l1 2.2 2.4.3-1.8 1.7.5 2.4L40 11.4l-2.1 1.2.5-2.4-1.8-1.7 2.4-.3z" /></svg>
          </div>
          <span class="tag">{{ course.tag }}</span>
          <h3>{{ course.title }}<small v-if="course.subtitle">{{ course.subtitle }}</small></h3>
          <ul><li v-for="point in course.points" :key="point">{{ point }}</li></ul>
          <div class="fee"><span>Học phí</span><b>{{ course.fee }}</b></div>
          <div class="acts">
            <a class="btn solid" href="https://zalo.me/0948190585" target="_blank" rel="noopener">Tư vấn</a>
            <a class="btn ghost" :href="course.brochure" target="_blank" rel="noopener">Brochure</a>
          </div>
        </div>
      </div>
      <div class="perks stg">
        <div v-for="[icon, text] in perks" :key="text"><b>{{ icon }}</b><span>{{ text }}</span></div>
      </div>
      <p class="ac-foot rv">Theo dõi lịch khai giảng và hậu trường lớp học tại <a href="https://www.facebook.com/chaunguyenacademy" target="_blank" rel="noopener">Facebook Châu Nguyễn Academy</a> · Hotline 094 819 0585</p>
    </div>
  </section>
</template>
