/* =====================================================================
   CHUYỆN RIÊNG (!) — nhiệm vụ cá nhân & upsell ngầm từ tuần 2 trở đi.
   Nạp sau js/phong-thi-nghiem.js và trước js/che-do.js / js/khoi-dong.js.
   Mỗi nhân vật có Lần 1 (!) bắt đầu từ minDay (>= ngày 8) và Lần 2 tự động
   khi gặp lại nhân vật đó vào một ngày sau (dayNum > st.day).
   ===================================================================== */
'use strict';

const CHUYEN_RIENG = [
  {
    id: 'tu',
    who: 0,           // Bà Tư · lò bánh mì
    minDay: 9,        // Tuần 2 (Ngày 9), thuần đời sống
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'neutral', line: 'Hơn ba tuần nay, sáng nào đúng năm giờ rưỡi cũng có cậu thanh niên ghé mua đúng hai ổ bánh mì không.', next: 't2' },
        t2: { exp: 'neutral', line: 'Cậu ấy đặt tiền lẻ gọn ghẽ lên khay, gật đầu một cái rồi đi thẳng, chưa từng nói câu nào.', next: 't3' },
        t3: {
          exp: 'neutral',
          line: 'Bà cứ lo không biết bánh mình nướng bị khô hay cậu ấy đang vướng chuyện gì nặng lòng?',
          choices: [
            { label: 'Mua đều hơn ba tuần là không chê bánh rồi bà; có khi người ta mới tan ca đêm mệt.', next: 't4_respect', pick: 'respect' },
            { label: 'Kẹp mẩu giấy nhỏ trong túi: "Bánh mới ra lò, ăn nóng cho đỡ mệt".', next: 't4_note', pick: 'note' }
          ]
        },
        t4_respect: {
          exp: 'neutral',
          line: 'Bà cũng đoán người ta mệt. Chỉ tại bán hàng quen ríu rít, thấy ai lặng lẽ đi vậy cứ áy náy sao ấy.',
          choices: [
            { label: 'Giữ cho người ta một chỗ không phải gồng lên xã giao cũng là tử tế rồi bà.', next: 't5_respect' },
            { label: 'Bà cứ chọn sẵn hai ổ nóng nhất đưa tận tay kèm nụ cười là đủ ấm.', next: 't5_respect' }
          ]
        },
        t5_respect: { exp: 'happy', line: 'Ừ, nghe con nói bà nhẹ dạ hẳn.', chatPts: 25, done: true },
        t4_note: { exp: 'happy', line: 'Cách này hay, đỡ ngại hẳn nhỉ.', chatPts: 25, done: true }
      }
    },
    visit2: {
      byBranch: {
        respect: {
          startNode: 'u1',
          nodes: {
            u1: { exp: 'happy', line: 'Con có biết chuyện gì động trời không', next: 'u2' },
            u2: { exp: 'happy', line: 'Tự dưng cậu thanh niên hôm nọ bà kể nói nhỏ: "Cháu làm ca đêm xưởng đúc, mấy hôm mệt nên ngại mở miệng. Bánh ngon lắm ạ."', chatPts: 25, done: true }
          }
        },
        note: {
          startNode: 'u1',
          nodes: {
            u1: { exp: 'happy', line: 'Sáng nay ở tiệm bà có quả cam sành với mẩu giấy: "Cháu tan ca đêm, cảm ơn bà giữ bánh nóng cho cháu."', next: 'u2' },
            u2: { exp: 'happy', line: 'Ăn quả cam thấy mát hẳn ruột cháu ạ.', chatPts: 25, done: true }
          }
        }
      }
    }
  },

  {
    id: 'hoa',
    who: 7,           // Chị Hoa · tiệm vàng bạc
    minDay: 11,       // Tuần 2 (Ngày 11), thuần tâm lý
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'neutral', line: 'Sáng bà cụ đầu ngõ mang chiếc nhẫn móp tới nhờ chị nắn tròn lại.', next: 't2' },
        t2: { exp: 'neutral', line: 'Bà bảo vàng ông nhà để lại, nhưng chị nhìn là biết là đồng thau mạ mòn hết rồi.', next: 't3' },
        t3: {
          exp: 'neutral',
          line: 'Bà không bán, mà lúc về lại hỏi: "Còn giữ giá không phòng lúc túng?" Chị bảo bà về đi để chị xem, nhưng giờ không biết nói sao này',
          choices: [
            { label: 'Nói thật: đồng mạ không có giá vàng.', next: 't4_truth', pick: 'truth' },
            { label: 'Gọi "hợp kim cũ" chứ đừng dùng từ "đồ giả".', next: 't4_alloy', pick: 'alloy' },
            { label: 'Hỏi khéo xem nhà bà có đang kẹt tiền không.', next: 't4_probe', pick: 'probe' }
          ]
        },
        t4_truth: { exp: 'annoy', line: 'Đúng nghề chị đấy, chỉ sợ cắt mất chỗ tựa tinh thần lúc bà nhắc tới ông nhà.', next: 't5_end' },
        t4_alloy: { exp: 'happy', line: 'Ừ ha. Đổi từ ngữ nghe đỡ nặng hẳn mà không phải chị nói xạo.', next: 't5_end' },
        t4_probe: { exp: 'happy', line: 'Phải biết bà hỏi bâng quơ hay kẹt tiền thuốc men thật cơ.', next: 't5_end' },
        t5_end: { exp: 'neutral', line: 'Cảm ơn em, chiều bà cụ quay lại chị sẽ liệu lời.', chatPts: 30, done: true }
      }
    },
    visit2: {
      byBranch: {
        truth: {
          startNode: 'v1',
          nodes: {
            v1: { exp: 'happy', line: 'Chị nói nhẹ nhàng. Bà cười, bảo là: "Biết mà, hồi năm 75 ông ấy nghèo rớt lấy đâu ra vàng."', next: 'v2' },
            v2: { exp: 'happy', line: 'Bà bảo mấy tiệm khác toàn ậm ừ, mỗi chị dám nói thật.', chatPts: 30, done: true }
          }
        },
        alloy: {
          startNode: 'v1',
          nodes: {
            v1: { exp: 'happy', line: 'Nghe chị gọi "hợp kim đồng", bà kể hồi xưa ông đi sửa máy gặt, tự nhiên đâu ra cho bà chiếc nhẫn.', next: 'v2' },
            v2: { exp: 'happy', line: 'Làm được nhẫn từ máy đấy chị cũng nể thật.', chatPts: 30, done: true }
          }
        },
        probe: {
          startNode: 'v1',
          nodes: {
            v1: { exp: 'happy', line: 'Hóa ra bà không kẹt tiền — mà ra là sợ chia tài sản cho con.', next: 'v2' },
            v2: { exp: 'happy', line: 'Thế này là khỏi lo con cái cãi cọ rồi.', chatPts: 30, done: true }
          }
        }
      }
    }
  },

  {
    id: 'ba',
    who: 1,           // Chú Ba · nông dân
    minDay: 14,       // Tuần 2 (Ngày 14, có sẵn HCl)
    reqChems: ['HCl'],
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'neutral', line: 'Sáng chú dọn cỏ ngoài mương, tìm thấy một cái hộp thiếc cũ.', next: 't2' },
        t2: { exp: 'neutral', line: 'Nắp nó gỉ đóng cứng ngắc, bên trong có cái gì ấy, lắc nghe lộc cộc.', next: 't3' },
        t3: {
          exp: 'neutral',
          line: 'Chú định dùng kìm bẻ mà sợ rách hộp — cháu biết cách nào gỡ gỉ không?',
          choices: [
            { label: 'Chấm ít HCl loãng quanh khe nắp cho tan gỉ.', next: 't4_hcl', pick: 'hcl' },
            { label: 'Ngâm dầu hỏa qua đêm rồi gõ nhẹ viền.', next: 't4_oil', pick: 'oil' },
            { label: 'Hỏi người lớn trong xóm xem có thể của ai.', next: 't4_ask', pick: 'ask' }
          ]
        },
        t4_hcl: {
          exp: 'neutral',
          line: 'Lỡ bên trong có giấy tờ thì axit ngấm qua khe làm mủn mất sao?',
          choices: [
            { label: 'Chấm tăm bông mép ngoài thôi, dốc ngược hộp xuống.', next: 't5_hcl_ok' },
            { label: 'Sợ giấy thì thôi, đánh mép ngoài rồi ngâm dầu.', next: 't5_switch' }
          ]
        },
        t5_hcl_ok: {
          exp: 'happy',
          line: 'Nghe hợp lý đấy, dốc ngược thì khỏi chảy vào trong. Cảm ơn cháu nhé!',
          upsell: { chems: ['HCl'], pts: 80, thanks: 'Ồ, cháu rót luôn cho chú axit à? Quý quá, để chiều chú chấm thử luôn' },
          done: true
        },
        t5_switch: { exp: 'happy', line: 'Phải đấy, chậm một ngày mà giữ nguyên đồ bên trong vẫn hơn.', chatPts: 25, done: true },
        t4_oil: { exp: 'happy', line: 'Nhà chú có dầu rồi, để tối nay chú ngâm thử xem sao.', chatPts: 25, done: true },
        t4_ask: { exp: 'neutral', line: 'Có lý, nhỡ đồ kỷ niệm nhà ai quanh đây. Chiều chú ra trà đá hỏi.', chatPts: 25, done: true }
      }
    },
    visit2: {
      byBranch: {
        hcl: {
          startNode: 'b1',
          nodes: {
            b1: { exp: 'happy', line: 'Chấm HCl một lát hết gỉ, bật nắp thấy năm viên bi ve với cái còi sắt.', next: 'b2' },
            b2: {
              exp: 'happy',
              line: 'Kèm mẩu giấy viết "Sáu – 1978". Chú mang qua ao cá đưa lại, đoán xem ông ấy phản ứng sao?',
              choices: [
                { label: 'Ông Sáu nhận ra ngay hả chú?', next: 'b3' },
                { label: 'Chắc ông ấy bất ngờ lắm.', next: 'b3' }
              ]
            },
            b3: { exp: 'happy', line: 'Đứng hình luôn, còn bảo chú làm bay mất lớp "gỉ lịch sử"???', chatPts: 25, done: true }
          }
        },
        oil: {
          startNode: 'b1',
          nodes: {
            b1: { exp: 'happy', line: 'Ngâm dầu qua đêm bật nguyên nắp, trong có bi ve, còi đồng với giấy "Sáu – 1978".', next: 'b2' },
            b2: { exp: 'happy', line: 'Ông Sáu giấu hồi trốn học đi đá banh, thổi thử cái còi vẫn kêu tít.', chatPts: 25, done: true }
          }
        },
        ask: {
          startNode: 'b1',
          nodes: {
            b1: { exp: 'happy', line: 'Chú vừa tả cái hộp ở chỗ mương, Ông Sáu nhận ngay là của ông í.', next: 'b2' },
            b2: { exp: 'happy', line: 'Hai ông cháu khui ngay tại quán trà, thấy năm viên bi ve với cái còi cũ.', chatPts: 25, done: true }
          }
        }
      }
    }
  },

  {
    id: 'na',
    who: 2,           // Bé Na · học sinh lớp 8
    minDay: 16,       // Tuần 3 (Ngày 16: CO2 + 2NaOH -> Na2CO3)
    reqChems: ['Na2CO3'],
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'neutral', line: 'Lớp em chuẩn bị trò truy tìm kho báu sinh hoạt hè.', next: 't2' },
        t2: { exp: 'annoy', line: 'Em thử viết mật thư bằng nước chanh rồi hơ nến cho hiện chữ, mà hơ quá tay cháy mất nửa rồi. Huhu', next: 't3' },
        t3: {
          exp: 'neutral',
          line: 'Có cách nào hiện chữ mà không phải dí lửa vào giấy không ạ?',
          choices: [
            { label: 'Viết bằng nước sô-đa Na₂CO₃ loãng, đọc thì quét nước nghệ cho hiện đỏ nâu.', next: 't4_chem', pick: 'chem' },
            { label: 'Vẫn dùng nước chanh nhưng hơ xa bóng đèn nóng chứ đừng dùng nến.', next: 't4_lamp', pick: 'lamp' },
            { label: 'Đổi sang mật mã ký hiệu bảng tuần hoàn, khỏi cần mực ẩn.', next: 't4_ptable', pick: 'ptable' }
          ]
        },
        t4_chem: {
          exp: 'neutral',
          line: 'Hay thế ạ! Khô đi nó có bị lộ màu trên giấy không?',
          choices: [
            { label: 'Nước Na₂CO₃ loãng khô đi trong suốt hẳn, gặp nước nghệ mới hóa đỏ nâu.', next: 't5_chem_ok' },
            { label: 'Hoặc dùng nước bắp cải tím với giấm cũng hiện chữ rõ mà không tự lộ.', next: 't5_chem_alt' }
          ]
        },
        t5_chem_ok: {
          exp: 'happy',
          line: 'Làm thế được à? Cảm ơn anh chị nhé, về em thử viết bằng tăm bông xem sao!',
          upsell: { chems: ['Na2CO3'], pts: 80, thanks: 'Ủa, cho em xin luôn ít Na₂CO₃ để thử mật thư hả? Em cảm ơn nhiều lắm!' },
          done: true
        },
        t5_chem_alt: { exp: 'happy', line: 'Nghe hay quá! Cảm ơn anh chị nhiều nhé!', chatPts: 25, done: true },
        t4_lamp: { exp: 'happy', line: 'Ừ ha, bóng đèn nóng đều chứ không táp lửa như nến. Em về thử lại!', chatPts: 25, done: true },
        t4_ptable: { exp: 'happy', line: 'Ghép ký hiệu hóa học thành tên chỗ giấu nghe ngầu phết, cảm ơn ạ!', chatPts: 25, done: true }
      }
    },
    visit2: {
      byBranch: {
        chem: {
          startNode: 'n1',
          nodes: {
            n1: { exp: 'happy', line: 'Lúc em quét nước nghệ lên tờ giấy trắng mà chữ đỏ nâu hiện ra, cả tổ ồ lên tưởng ảo thuật.', next: 'n2' },
            n2: { exp: 'happy', line: 'Đội em giải xong sớm nhất, còn bị tụi lớp khác hỏi bí kíp.', chatPts: 25, done: true }
          }
        },
        lamp: {
          startNode: 'n1',
          nodes: {
            n1: { exp: 'happy', line: 'Em hơ qua bóng đèn bàn học, chữ nâu hiện đều tăm tắp không sém một góc nào.', next: 'n2' },
            n2: { exp: 'happy', line: 'Cả tờ báo tường trò chơi giữ nguyên vẹn luôn.', chatPts: 25, done: true }
          }
        },
        ptable: {
          startNode: 'n1',
          nodes: {
            n1: { exp: 'happy', line: 'Đố anh chị biết ai giải mật mã bảng tuần hoàn nhanh nhất lớp em?', next: 'n2' },
            n2: { exp: 'happy', line: 'Thằng Tí đấy — bình thường nghịch ngợm mà tới lúc truy tìm kho báu đọc ký hiệu nhanh như điện.', chatPts: 25, done: true }
          }
        }
      }
    }
  },

  {
    id: 'minh',
    who: 3,           // Anh Minh · thợ xây
    minDay: 19,       // Tuần 3 (Ngày 19: có sẵn CuSO4 và điều chế được CaSO4)
    reqChems: ['CuSO4', 'CaSO4'],
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'neutral', line: 'Tháng sau là sinh nhật con bé nhà anh rồi.', next: 't2' },
        t2: { exp: 'neutral', line: 'Đồ chơi chợ sợ nó chê trẻ con, mà mua trang sức thì chát quá.', next: 't3' },
        t3: {
          exp: 'neutral',
          line: 'Bên em có cái gì tự làm ở nhà cho lạ mắt không?',
          choices: [
            { label: 'Nuôi tinh thể CuSO₄ xanh lam tặng nó.', next: 't4_cu', pick: 'cuso4' },
            { label: 'Tranh nổi bằng thạch cao CaSO₄.', next: 't4_ca', pick: 'caso4' },
            { label: 'Vào hỏi Chị Hoa tiệm vàng hỏi mẫu nào rẻ.', next: 't4_hoa', pick: 'chihoa' }
          ]
        },
        t4_cu: {
          exp: 'neutral',
          line: 'CuSO₄ chẳng phải thuốc phun nấm ngoài vườn à? Có độc không?',
          choices: [
            { label: 'Đóng kín lọ thủy tinh dày để ngắm, đừng mở nắp.', next: 't5_cu_seal' },
            { label: 'Sợ bé táy máy thì thay bằng đường phèn hoặc phèn chua.', next: 't5_cu_alt' }
          ]
        },
        t5_cu_seal: {
          exp: 'happy',
          line: 'Nghe hợp lý đấy, để cuối tuần anh kiếm thử xem sao.',
          upsell: { chems: ['CuSO4'], pts: 80, thanks: 'Ủa, tiệm có sẵn CuSO₄ luôn hả? Đẹp màu thật, cảm ơn em nhé!' },
          done: true
        },
        t5_cu_alt: {
          exp: 'happy',
          line: 'Làm thế được à? Cảm ơn em nhé, để anh về cân nhắc xem.',
          chatPts: 25,
          done: true
        },
        t4_ca: {
          exp: 'happy',
          line: 'Làm thế được à? Nghe cũng hay, cảm ơn em nhé!',
          upsell: { chems: ['CaSO4'], pts: 100, thanks: 'Ồ, em lọc sẵn cho anh phần thạch cao luôn à? Bột mịn thế này làm tranh chắc ăn rồi!' },
          done: true
        },
        t4_hoa: {
          exp: 'neutral',
          line: 'Nhưng mặc áo dính bụi xi măng bước vào tiệm vàng anh hơi ngại...',
          choices: [
            { label: 'Tan ca tắm rửa xong rồi ghé cho thoải mái.', next: 't5_hoa' }
          ]
        },
        t5_hoa: { exp: 'happy', line: 'Ừ, tối anh tạt qua hỏi thẳng chị ấy xem sao.', chatPts: 25, done: true }
      }
    },
    visit2: {
      byBranch: {
        cuso4: {
          startNode: 'm1',
          nodes: {
            m1: { exp: 'neutral', line: 'Vụ lọ tinh thể hôm trước trầy trật hai mẻ mới xong.', next: 'm2' },
            m2: {
              exp: 'happy',
              line: 'Mẻ đầu tối nào anh cũng động vào nên chẳng ra gì. Mẻ sau đặt nóc tủ bốn hôm thì ra cục xanh trong veo. Đẹp lắm',
              choices: [
                { label: 'Cháu nó thích không hả anh?', next: 'm3' }
              ]
            },
            m3: { exp: 'happy', line: 'Mê tít luôn nhé. Ha ha ha.', chatPts: 25, done: true }
          }
        },
        caso4: {
          startNode: 'c1',
          nodes: {
            c1: { exp: 'happy', line: 'Tranh ảnh thạch cao hôm trước láng mịn thật, mỗi tội hơi xấu.', next: 'c2' },
            c2: { exp: 'happy', line: 'Con bé bảo là sau bố chỉ cần mua thôi rồi con làm cho bố xem nhá. Ha ha ha.', chatPts: 25, done: true }
          }
        },
        chihoa: {
          startNode: 'h1',
          nodes: {
            h1: { exp: 'neutral', line: 'Hôm bữa nghe em sang tiệm Chị Hoa, hóa ra chị ấy thật là một con người thư giãn', next: 'h2' },
            h2: { exp: 'happy', line: 'Chị tìm khay bạc dưới tủ có mấy cái nhẫn đánh sáng trưng. Cô nương thích lắm. Hề hề', chatPts: 25, done: true }
          }
        }
      }
    }
  },

  {
    id: 'sau',
    who: 5,           // Ông Sáu · chủ ao cá
    minDay: 21,       // Tuần 3 (Ngày 21: Fe + H2SO4/CuSO4 -> FeSO4; Fe + HCl -> FeCl2)
    reqChems: ['FeSO4', 'FeCl2'],
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'neutral', line: 'Tối qua ngồi uống trà, ông kể hồi xưa pha trà bằng nước giếng nó đen như mực.', next: 't2' },
        t2: {
          exp: 'annoy',
          line: 'Mấy đứa cháu cười bảo ông nói phét — chẳng lẽ trí nhớ ông lẫn rồi à?',
          choices: [
            { label: 'Nước nhiễm sắt gặp chất chát trong trà hóa tím đen thật đấy.', next: 't3_exp', pick: 'explain' },
            { label: 'Nhỏ xíu FeSO₄ vào chén trà là thấy đổi màu ngay, hết cãi.', next: 't3_demo', pick: 'demo' }
          ]
        },
        t3_exp: { exp: 'happy', line: 'Đấy! Ông nhớ mang máng hồi đi học có nhắc tới sắt với trà mà tụi nó không tin.', chatPts: 25, done: true },
        t3_demo: {
          exp: 'neutral',
          line: 'Làm thế được à? Nhưng lấy đâu ra muối sắt mà nhỏ thử cho tụi nó tin?',
          choices: [
            { label: 'Có chút FeSO₄ hay FeCl₂ loãng là thử được ngay thôi ông.', next: 't4_demo_salt' },
            { label: 'Không có muối sắt thì ông lấy nước ngâm đinh sắt rỉ vài hôm thử cũng ra.', next: 't4_demo_rust' }
          ]
        },
        t4_demo_salt: {
          exp: 'happy',
          line: 'Nghe hợp lý đấy, để bữa nào ông kiếm thử một ít cho tụi nhỏ sáng mắt.',
          upsell: { chems: ['FeSO4', 'FeCl2'], pts: 100, thanks: 'Ủa, cháu pha sẵn luôn cho ông phần muối sắt đấy à? Tối nay tụi nhỏ hết đường cãi rồi!' },
          done: true
        },
        t4_demo_rust: {
          exp: 'happy',
          line: 'Ra là thế! Cảm ơn cháu nhé, tối về ông thử liền.',
          upsell: { chems: ['FeSO4', 'FeCl2'], pts: 100, thanks: 'Ủa, cháu pha sẵn luôn cho ông phần muối sắt đấy à? Tối nay tụi nhỏ hết đường cãi rồi!' },
          done: true
        }
      }
    },
    visit2: {
      byBranch: {
        explain: {
          startNode: 's1',
          nodes: {
            s1: { exp: 'happy', line: 'Tối qua ông kể lại chuyện sắt với trà, thằng cháu lớn tra mạng xong im re.', next: 's2' },
            s2: { exp: 'happy', line: 'Ông bắt nó đấm lưng miễn phí cả tuần luôn. Mè với chả nheo. Ha ha ha', chatPts: 25, done: true }
          }
        },
        demo: {
          startNode: 's1',
          nodes: {
            s1: { exp: 'happy', line: 'Tối qua ông nhỏ đúng một giọt muối sắt vào chén trà, nước chuyển tím đen ngay trước mắt cả nhà.', next: 's2' },
            s2: { exp: 'happy', line: 'Bọn nhỏ lác mắt luôn. Xong thằng út xin ông dạy làm thêm trò khác.', chatPts: 25, done: true }
          }
        }
      }
    }
  },

  {
    id: 'mai',
    who: 9,           // Cô Mai · quán chè
    minDay: 22,       // Tuần 4 (Ngày 22: Na + H2O -> NaOH, CO2 + NaOH -> NaHCO3)
    reqChems: ['NaHCO3'],
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'annoy', line: 'Sáng cô suýt mang trả cả rổ hoa đậu biếc ngoài chợ.', next: 't2' },
        t2: { exp: 'annoy', line: 'Nấu ra xanh dương đẹp lắm, vắt miếng chanh vào nó hóa tím hồng rực lên.', next: 't3' },
        t3: {
          exp: 'neutral',
          line: 'Con làm tiệm hóa chất — có phải người ta nhuộm phẩm không?',
          choices: [
            { label: 'Không đâu ạ. Sắc tố tự nhiên đổi theo pH như quỳ tím đấy cô.', next: 't4_ph', pick: 'ph' },
            { label: 'Thêm xíu NaHCO₃ còn ra xanh ngọc nữa cơ. Nó là thế đấy ạ', next: 't4_soda', pick: 'soda' },
            { label: 'Hoa thật đấy, cô cứ đưa chanh cho khách tự vắt tại bàn.', next: 't4_table', pick: 'table' }
          ]
        },
        t4_ph: { exp: 'happy', line: 'Trời, may hỏi con trước không cô mang ra chợ mắng oan người bán rồi.', chatPts: 25, done: true },
        t4_soda: {
          exp: 'neutral',
          line: 'Ồ. Khoan! Thuốc muối bỏ vào trà đá uống có bị lợ mùi xà phòng không?',
          choices: [
            { label: 'Chấm tí tẹo rồi pha đường phèn là êm vị.', next: 't5_soda_ok' }
          ]
        },
        t5_soda_ok: {
          exp: 'happy',
          line: 'Làm thế được à? Cảm ơn con nhé, để trưa cô thử pha một ly xem.',
          upsell: { chems: ['NaHCO3'], pts: 80, thanks: 'Ủa, cho cô luôn ít NaHCO₃ hả con? May quá, khỏi phải chạy ra tiệm tạp hóa!' },
          done: true
        },
        t4_table: { exp: 'happy', line: 'Hay nha, tụi học sinh mê mấy trò nước đổi màu lắm.', chatPts: 25, done: true }
      }
    },
    visit2: {
      byBranch: {
        ph: {
          startNode: 'm1',
          nodes: {
            m1: { exp: 'happy', line: '"Trà đậu biếc đổi màu tự nhiên", con thấy quảng cáo thế xịn chưa?', next: 'm2' },
            m2: { exp: 'happy', line: 'Tất nhiên rồi, các bạn học sinh ngồi kín hàng cô hôm nay đó. Hihi', chatPts: 25, done: true }
          }
        },
        soda: {
          startNode: 'm1',
          nodes: {
            m1: { exp: 'happy', line: 'Cô chấm đúng đầu đũa NaHCO₃, thế là lên đủ ba tầng màu sắc mà không lợ chút nào.', next: 'm2' },
            m2: { exp: 'happy', line: 'Món mới đấy nhé. Chiều ghé quán cô pha tặng cho một ly "Trà Ba Tầng" miễn phí.', chatPts: 25, done: true }
          }
        },
        table: {
          startNode: 'm1',
          nodes: {
            m1: { exp: 'happy', line: 'Bàn nào bưng ra cũng giơ điện thoại quay cảnh vắt chanh đổi màu, mấy bàn bên thấy lạ bắt chước.', next: 'm2' },
            m2: { exp: 'happy', line: 'Cô hết luôn chanh rồi đấy.', chatPts: 25, done: true }
          }
        }
      }
    }
  }
];

const REPLY_OUT_MS = 230;
function questSetUI(badgeShow, nextShow, choices){
  const badge = G.querySelector('#qbadge');
  if(badge){
    if(badgeShow === 'ask'){ badge.textContent = '!'; badge.hidden = false; }
    else badge.hidden = true;
  }
  const spn = G.querySelector('#spnext');
  if(spn) spn.hidden = !nextShow;

  const bar = G.querySelector('#replybar');
  if(!bar) return;
  if(lab) clearTimeout(lab._replyT);
  const seq = lab ? (lab._replySeq = (lab._replySeq || 0) + 1) : 0;

  if(!choices || !choices.length){
    if(bar.children.length && !bar.classList.contains('hidden')){
      bar.classList.remove('entering');
      bar.classList.add('leaving');
      const clearNow = () => {
        if(lab && lab._replySeq !== seq) return;
        bar.classList.remove('leaving', 'entering');
        bar.classList.add('hidden');
        bar.innerHTML = '';
      };
      if(lab) lab._replyT = setTimeout(clearNow, REPLY_OUT_MS);
      else setTimeout(clearNow, REPLY_OUT_MS);
    } else {
      bar.classList.remove('leaving', 'entering');
      bar.classList.add('hidden');
      bar.innerHTML = '';
    }
    return;
  }

  bar.classList.toggle('cols-2', choices.length === 4);
  bar.innerHTML = choices.map((c, idx) =>
    '<button type="button" class="replybtn" data-idx="' + idx + '" style="--i:' + idx + '">' + c.label + '</button>'
  ).join('');
  bar.classList.remove('hidden', 'leaving');
  bar.classList.add('entering');
  void bar.offsetWidth;
  requestAnimationFrame(() => {
    if(lab && lab._replySeq !== seq) return;
    bar.classList.remove('entering');
  });
  bar.querySelectorAll('.replybtn').forEach(btn => {
    btn.onclick = () => questPickChoice(choices[+btn.dataset.idx], btn);
  });
}

function questScheduleExpReset(){
  if(!lab) return;
  clearTimeout(lab._expT);
  const wait = Math.max(1200, (lab.sayEnd || 0) - Date.now() + 900);
  lab._expT = setTimeout(() => {
    if(lab && lab.quest && lab.quest.mode !== 'leaving') setExp('neutral');
  }, wait);
}

function questOnCustomer(od){
  if(!lab) return;
  clearTimeout(lab._expT);
  clearTimeout(lab._replyT);
  lab._replySeq = (lab._replySeq || 0) + 1;
  lab.quest = null;
  const bar = G.querySelector('#replybar');
  if(bar){ bar.classList.remove('leaving', 'entering'); bar.classList.add('hidden'); bar.innerHTML = ''; }
  questSetUI(null, false, null);
  if(lab.day.free && !DEBUG) return;

  const def = CHUYEN_RIENG.find(q => q.who === od.who);
  if(!def) return;
  const dayNum = lab.i + 1;
  const st = (save.quests && save.quests[def.id]) || null;

  let visit = 0, branch = null;
  if(!st){
    if(!DEBUG){
      if(dayNum < def.minDay) return;
      if(def.reqChems){
        const have = dayHave(lab.day);
        if(!def.reqChems.every(f => have.has(f))) return;
      }
    }
    visit = 1;
  } else if(st.step === 1 && (DEBUG ? !(lab._questShiftDone && lab._questShiftDone.has(def.id)) : dayNum > st.day)){
    visit = 2;
    branch = st.branch;
  } else {
    return;
  }

  lab.quest = {
    def,
    visit,
    branch,
    mode: 'idle',
    nodeKey: null,
    upsell: null,
    upsellDone: false,
    chatAwarded: false
  };
  questSetUI('ask', false, null);
}

function questOpen(){
  if(!lab || !lab.quest || lab.quest.mode !== 'idle') return;
  const q = lab.quest;
  const spec = q.visit === 1 ? q.def.visit1 : q.def.visit2.byBranch[q.branch];
  if(!spec) return;
  q.mode = 'talking';
  questSetUI(null, false, null);
  SFX.talk();
  questShowNode(spec.startNode);
}

function questShowNode(key){
  if(!lab || !lab.quest) return;
  const q = lab.quest;
  const spec = q.visit === 1 ? q.def.visit1 : q.def.visit2.byBranch[q.branch];
  const node = spec && spec.nodes[key];
  if(!node) return;
  q.nodeKey = key;
  setExp(node.exp || 'neutral');
  custSay(node.line);

  if(node.upsell && !q.upsell){
    q.upsell = Object.assign({}, node.upsell);
    q.upsellDone = false;
  }
  if(node.chatPts && !q.chatAwarded){
    q.chatAwarded = true;
    const pts = typeof runExtra === 'function' ? runExtra(node.chatPts) : 0;
    if(pts && typeof hudPop === 'function'){
      hudPop(G.querySelector('#tleft'), '+' + pts + '<small>chuyện riêng</small>', 'run-plus');
    }
  }

  if(node.done){
    q.mode = 'done';
    if(!lab._questShiftDone) lab._questShiftDone = new Set();
    lab._questShiftDone.add(q.def.id);
    if(!save.quests) save.quests = {};
    save.quests[q.def.id] = {
      step: q.visit,
      branch: q.branch || Object.keys(q.def.visit2.byBranch)[0],
      day: lab.i + 1
    };
    persist();
    questSetUI(null, false, null);
    questScheduleExpReset();
  } else if(node.choices && node.choices.length){
    questSetUI(null, false, node.choices);
  } else {
    questSetUI(null, !!node.next, null);
  }
}

function questPickChoice(choice, btn){
  if(!lab || !lab.quest) return;
  const q = lab.quest, bar = G.querySelector('#replybar');
  if(bar && bar.classList.contains('leaving')) return;
  if(choice.pick && q.visit === 1) q.branch = choice.pick;
  SFX.talk();
  clearTimeout(lab._replyT);
  const seq = (lab._replySeq = (lab._replySeq || 0) + 1);
  if(btn) btn.classList.add('picked');
  if(bar && bar.children.length){
    bar.classList.remove('entering');
    bar.classList.add('leaving');
    lab._replyT = setTimeout(() => {
      if(!lab || lab.quest !== q || lab._replySeq !== seq) return;
      bar.classList.remove('leaving');
      bar.classList.add('hidden');
      bar.innerHTML = '';
      questShowNode(choice.next);
    }, REPLY_OUT_MS);
    return;
  }
  questShowNode(choice.next);
}

function questBadgeClick(){
  if(!lab || !lab.otag || G.querySelector('#speech.hush')) return;
  finishSay();
  if(lab.quest && lab.quest.mode === 'idle') questOpen();
}

function questClick(){
  if(!lab || !lab.quest) return false;
  const q = lab.quest;
  if(q.mode === 'idle'){
    questOpen();
    return true;
  }
  if(q.mode === 'talking'){
    const spec = q.visit === 1 ? q.def.visit1 : q.def.visit2.byBranch[q.branch];
    const node = spec && spec.nodes[q.nodeKey];
    if(node && node.next && !(node.choices && node.choices.length)){
      SFX.talk();
      questShowNode(node.next);
    }
    return true;
  }
  return false;
}

function questMatchUpsell(cont, up){
  const keys = Object.keys(cont).filter(f => cont[f] > 0);
  if(!keys.length) return null;
  const match = up.chems.find(f => cont[f] > 0);
  if(!match) return null;
  if(lab.sel === 'beaker' && tot(lab.undissolved) > 0){
    return { ok: false, text: REASON_LINES['chua-khuay'] };
  }
  if(CHEMS[match].s === 'k' && lab.sel !== 'gas'){
    return { ok: false, text: REASON_LINES[lab.big ? 'lop-khi' : 'vat-dung-khi'] };
  }
  if(isPrecip(match) && lab.sel !== 'solid' && !keys.every(f => CHEMS[f].s === 'r')){
    return { ok: false, text: REASON_LINES[lab.big ? 'lop-ran' : 'vat-dung-ran'] };
  }
  const others = keys.filter(f => f !== match && f !== 'H2O');
  if(others.length){
    return { ok: false, text: fillLine(REASON_LINES['lan-chat'], { list: others.map(sub).join(', ') }) };
  }
  return { ok: true, chem: match };
}

function questCheckUpsell(cont, part, od){
  if(!lab || !lab.quest || !lab.quest.upsell || lab.quest.upsellDone) return null;
  const q = lab.quest, up = q.upsell, c = CUSTOMERS[od.who];
  const u = questMatchUpsell(cont, up);
  if(!u) return null;

  if(u.ok){
    if(part) part.take();
    else if(lab.sel === 'beaker'){ lab.mix = {}; lab.dac = {}; lab.firstPour = null; lab.waterIn = false; lab.steam = false; lab.elecW = 0; }
    else if(lab.sel === 'gas') lab.gas = {}; else lab.solid = {};
    q.upsellDone = true;
    const pts = typeof runExtra === 'function' ? runExtra(up.pts) : 0;
    if(pts && typeof hudPop === 'function'){
      hudPop(G.querySelector('#tleft'), '+' + pts + '<small>chuyện riêng</small>', 'run-plus');
    }
    setExp('happy');
    ghostFX({ chem: u.chem });
    SFX.coin(); setTimeout(SFX.clink, 150);
    updateBeaker();
    custSay(up.thanks);
    questScheduleExpReset();
    return 'handled';
  }

  if(checkServe(cont, od) === true) return null;
  custSay(capSent(fillLine(pickLine(COMPLAIN), { A: c[2], r: fillLine(u.text, { A: c[2] }) + '!' })));
  setExp('annoy');
  SFX.err();
  const cu = G.querySelector('#custwalk'), nt = G.querySelector('#speech');
  [cu, nt].forEach(el => { el.classList.remove('shaken'); void el.offsetWidth; el.classList.add('shaken'); });
  setTimeout(() => { if(lab && lab.quest && lab.quest.mode !== 'leaving') setExp('neutral'); }, 1800);
  return 'error';
}

function questOnMainServe(c){
  if(!lab) return null;
  clearTimeout(lab._expT);
  questSetUI(null, false, null);
  const q = lab.quest;
  if(!q) return null;
  const interrupted = q.mode === 'idle' || q.mode === 'talking';
  q.mode = 'leaving';
  if(interrupted && typeof EARLY_BYE_LINES !== 'undefined' && EARLY_BYE_LINES.length){
    return fillLine(pickLine(EARLY_BYE_LINES), { A: c[2] });
  }
  return null;
}

function questOnLeave(){
  if(!lab) return;
  clearTimeout(lab._expT);
  questSetUI(null, false, null);
  lab.quest = null;
}

addEventListener('keydown', e => {
  if(!lab || !lab.quest || G.querySelector('.overlay') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if(['1', '2', '3', '4'].includes(e.key)){
    const btn = G.querySelector('#replybar .replybtn[data-idx="' + (+e.key - 1) + '"]');
    if(btn && !G.querySelector('#replybar.hidden, #replybar.leaving, #replybar.entering')) btn.click();
  }
});
