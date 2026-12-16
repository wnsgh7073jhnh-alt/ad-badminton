# promo-inbox (인스타 홍보팀 초안 받는 곳)
홍보팀이 만든 초안을 여기에 올리면, 서버(promoInbox)가 30분마다 운영자 사이트 '인스타 홍보'에 **승인 대기**로 가져가요.
인스타에는 준호님이 운영자 사이트에서 **완료 · 바로 게시**를 눌러야만 올라가요.
drafts/<id>/draft.json : {type:'post'|'reel', title, caption, images:[…jpg] | video:'reel.mp4', cover:'cover.jpg', note}
