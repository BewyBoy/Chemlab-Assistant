/* =====================================================================
   BẢNG PHẢN ỨNG — nguồn sự thật duy nhất cho hoá học trong cốc.
   index.html nạp file này; runReactions()/electrolyse()/burnInJar() (phong-thi-nghiem.js) tra thẳng vào đây.

   Cấu trúc một dòng:
     rg    chất tham gia  {công thức: hệ số}
     pr    chất tạo thành {công thức: hệ số}
     heat  1 = phải đun (đèn cồn)
     dry   1 = NUNG CHẤT RẮN KHÔ (đi kèm heat): chỉ chạy khi trong cốc không có nước hay dung dịch nào — bazơ
             không tan, muối cacbonat, KMnO₄, khử oxit kim loại… Kết tủa phải lọc ra đĩa, kéo đĩa vào cốc khô rồi
             mới đun. Nước sinh ra bay thành hơi, không đọng lại trong cốc
     burn  1 = phản ứng CHÁY: KHÔNG chạy trong cốc. Chất rắn đặt lên muôi đốt, hơ qua
             đèn cồn cho bén lửa rồi đưa vào lọ khí (O₂ / Cl₂) — xem burnInJar()
     elec  1 = phải cắm nguồn điện phân (người chơi tự định lượng, không tự chạy)
     exo   1 = toả nhiệt, cốc loé sáng
     vent  ['X'] = khí X thoát ra ở cực dương, KHÔNG hứng vào bình được
     last  1 = xếp sau cùng khi nhiều phản ứng cùng chạy được
     obs   hiện tượng quan sát được — hiện trên thẻ phản ứng và lúc đốt
     tag   {X:"đặc"} = ghi nồng độ sau công thức: HCl(đặc), H₂SO₄(loãng) — chỉ để hiển thị
     cond  "xt, p" = điều kiện thêm ghi trên mũi tên — chỉ để hiển thị
     rev   1 = phản ứng thuận nghịch, viết mũi tên ⇌

   Mọi công thức xuất hiện ở đây PHẢI có trong CHEMS (du-lieu.js).
   Sổ tay lưu phản ứng đã gặp theo SỐ THỨ TỰ trong mảng này (save.rx), nên
   KHÔNG chèn/xoá/đảo dòng ở giữa — chỉ sửa tại chỗ hoặc thêm vào cuối.
   ===================================================================== */
const REACTIONS = [

 /* ---------- 1. AXIT + BAZƠ TAN (trung hoà) ---------- */
 {rg:{HCl:1,NaOH:1},          pr:{NaCl:1,H2O:1}},
 {rg:{HCl:1,KOH:1},           pr:{KCl:1,H2O:1}},
 {rg:{HCl:2,'Ca(OH)2':1},     pr:{CaCl2:1,H2O:2}},
 {rg:{H2SO4:1,NaOH:2},        pr:{Na2SO4:1,H2O:2}},
 {rg:{H2SO4:1,KOH:2},         pr:{K2SO4:1,H2O:2}},
 {rg:{H2SO4:1,'Ca(OH)2':1},   pr:{CaSO4:1,H2O:2}},
 {rg:{HNO3:1,NaOH:1},         pr:{NaNO3:1,H2O:1}},
 {rg:{HNO3:1,KOH:1},          pr:{KNO3:1,H2O:1}},
 {rg:{H3PO4:1,NaOH:3},        pr:{Na3PO4:1,H2O:3}},

 /* ---------- 2. AXIT + BAZƠ KHÔNG TAN (hoà tan kết tủa) ---------- */
 {rg:{'Cu(OH)2':1,HCl:2},     pr:{CuCl2:1,H2O:2}},
 {rg:{'Cu(OH)2':1,H2SO4:1},   pr:{CuSO4:1,H2O:2}},
 {rg:{'Fe(OH)3':1,HCl:3},     pr:{FeCl3:1,H2O:3}},
 {rg:{'Fe(OH)3':2,H2SO4:3},   pr:{'Fe2(SO4)3':1,H2O:6}},
 {rg:{'Fe(OH)2':1,HCl:2},     pr:{FeCl2:1,H2O:2}},
 {rg:{'Fe(OH)2':1,H2SO4:1},   pr:{FeSO4:1,H2O:2}},
 {rg:{'Mg(OH)2':1,HCl:2},     pr:{MgCl2:1,H2O:2}},
 {rg:{'Mg(OH)2':1,H2SO4:1},   pr:{MgSO4:1,H2O:2}},
 {rg:{'Zn(OH)2':1,HCl:2},     pr:{ZnCl2:1,H2O:2}},
 {rg:{'Zn(OH)2':1,H2SO4:1},   pr:{ZnSO4:1,H2O:2}},
 {rg:{'Al(OH)3':1,HCl:3},     pr:{AlCl3:1,H2O:3}},
 {rg:{'Al(OH)3':2,H2SO4:3},   pr:{'Al2(SO4)3':1,H2O:6}},

 /* ---------- 3. KIM LOẠI + AXIT → muối + H₂ ---------- */
 {rg:{Zn:1,HCl:2},            pr:{ZnCl2:1,H2:1}, obs:'Zinc dissolves gradually, releasing colorless H₂ gas bubbles.'},
 {rg:{Fe:1,HCl:2},            pr:{FeCl2:1,H2:1}},
 {rg:{Mg:1,HCl:2},            pr:{MgCl2:1,H2:1}},
 {rg:{Al:2,HCl:6},            pr:{AlCl3:2,H2:3}},
 {rg:{Na:2,HCl:2},            pr:{NaCl:2,H2:1}, exo:1},
 {rg:{K:2,HCl:2},             pr:{KCl:2,H2:1},  exo:1},
 {rg:{Zn:1,H2SO4:1},          pr:{ZnSO4:1,H2:1}, tag:{H2SO4:'loãng'}},
 {rg:{Fe:1,H2SO4:1},          pr:{FeSO4:1,H2:1}, tag:{H2SO4:'loãng'}},
 {rg:{Mg:1,H2SO4:1},          pr:{MgSO4:1,H2:1}, tag:{H2SO4:'loãng'}},
 {rg:{Al:2,H2SO4:3},          pr:{'Al2(SO4)3':1,H2:3}, tag:{H2SO4:'loãng'}},
 {rg:{Na:2,H2SO4:1},          pr:{Na2SO4:1,H2:1}, exo:1, tag:{H2SO4:'loãng'}},
 {rg:{K:2,H2SO4:1},           pr:{K2SO4:1,H2:1},  exo:1, tag:{H2SO4:'loãng'}},

 /* ---------- 4. KIM LOẠI KIỀM + NƯỚC ---------- */
 {rg:{Na:2,H2O:2},            pr:{NaOH:2,H2:1}, exo:1, obs:'Sodium skitters across the water surface, fizzing and heating up.'},
 {rg:{K:2,H2O:2},             pr:{KOH:2,H2:1},  exo:1},

 /* ---------- 5. CHÁY TRONG OXI ----------
    Đốt thật: chất rắn trên muôi đốt → hơ đèn cồn → đưa vào lọ oxi (burn).
    Riêng H₂ là khí, không lên muôi được: trộn với O₂ trong cốc rồi châm lửa (heat). */
 {rg:{Mg:2,O2:1},             pr:{MgO:2},    burn:1, exo:1, obs:'Magnesium burns with a blinding white flame, leaving white MgO powder.'},
 {rg:{Cu:2,O2:1},             pr:{CuO:2},    burn:1, exo:1, obs:'Copper glows red-hot and forms a black coating — that is CuO.'},
 {rg:{Zn:2,O2:1},             pr:{ZnO:2},    burn:1, exo:1, obs:'Zinc burns, leaving ZnO powder (yellow while hot, white when cool).'},
 {rg:{Fe:3,O2:2},             pr:{Fe3O4:1},  burn:1, exo:1, obs:'Iron burns brightly, showering sparks and forming dark-brown Fe₃O₄ granules.'},
 {rg:{Al:4,O2:3},             pr:{Al2O3:2},  burn:1, exo:1, obs:'Aluminum powder burns brilliantly, leaving white Al₂O₃ powder.'},
 {rg:{Na:4,O2:1},             pr:{Na2O:2},   burn:1, exo:1, obs:'Sodium burns with a yellow flame.'},
 {rg:{K:4,O2:1},              pr:{K2O:2},    burn:1, exo:1, obs:'Potassium burns with a lilac-pink flame.'},
 {rg:{S:1,O2:1},              pr:{SO2:1},    burn:1, exo:1, obs:'Sulfur burns with a blue flame, releasing pungent SO₂ gas.'},
 {rg:{P:4,O2:5},              pr:{P2O5:2},   burn:1, exo:1, obs:'Phosphorus burns brightly, producing thick white smoke of P₂O₅ powder.'},
 {rg:{C:1,O2:1},              pr:{CO2:1},    burn:1, exo:1, obs:'Carbon glows red-hot then burns brightly, producing colorless CO₂ gas.'},
 {rg:{H2:2,O2:1},             pr:{H2O:2},    heat:1, exo:1, obs:'A mixture of hydrogen and oxygen pops sharply when lit, forming water.'},
 {rg:{C12H22O11:1,O2:12},     pr:{CO2:12,H2O:11}, burn:1, exo:1, obs:'Sugar melts, turns black, and burns away, producing CO₂ and water vapor.'},

 /* ---------- 6. KIM LOẠI ĐẨY KIM LOẠI KHỎI DUNG DỊCH MUỐI ----------
    Theo dãy hoạt động: Mg > Al > Zn > Fe > Cu > Ag                     */
 {rg:{Mg:1,ZnSO4:1},          pr:{MgSO4:1,Zn:1}},
 {rg:{Mg:1,FeSO4:1},          pr:{MgSO4:1,Fe:1}},
 {rg:{Mg:1,CuSO4:1},          pr:{MgSO4:1,Cu:1}},
 {rg:{Mg:1,CuCl2:1},          pr:{MgCl2:1,Cu:1}},
 {rg:{Al:2,CuSO4:3},          pr:{'Al2(SO4)3':1,Cu:3}},
 {rg:{Zn:1,FeSO4:1},          pr:{ZnSO4:1,Fe:1}},
 {rg:{Zn:1,CuSO4:1},          pr:{ZnSO4:1,Cu:1}},
 {rg:{Zn:1,CuCl2:1},          pr:{ZnCl2:1,Cu:1}},
 {rg:{Fe:1,CuSO4:1},          pr:{FeSO4:1,Cu:1}, obs:'Iron nail gets coated with reddish copper as the blue solution fades.'},
 {rg:{Fe:1,CuCl2:1},          pr:{FeCl2:1,Cu:1}},
 {rg:{Cu:1,AgNO3:2},          pr:{'Cu(NO3)2':1,Ag:2}, obs:'Copper wire gets coated with silvery-gray silver as the solution turns blue.'},
 // sắt(III) bị chính Fe hoặc Cu khử xuống sắt(II) — mẹo khắc bảng mạch
 {rg:{Fe:1,FeCl3:2},          pr:{FeCl2:3}},
 {rg:{Cu:1,FeCl3:2},          pr:{CuCl2:1,FeCl2:2}},

 /* ---------- 7. OXIT BAZƠ + AXIT ---------- */
 {rg:{MgO:1,HCl:2},           pr:{MgCl2:1,H2O:1}},
 {rg:{MgO:1,H2SO4:1},         pr:{MgSO4:1,H2O:1}},
 {rg:{ZnO:1,HCl:2},           pr:{ZnCl2:1,H2O:1}},
 {rg:{ZnO:1,H2SO4:1},         pr:{ZnSO4:1,H2O:1}},
 {rg:{CuO:1,HCl:2},           pr:{CuCl2:1,H2O:1}, obs:'Black CuO powder dissolves gradually, turning the solution blue.'},
 {rg:{CuO:1,H2SO4:1},         pr:{CuSO4:1,H2O:1}},
 {rg:{CuO:1,HNO3:2},          pr:{'Cu(NO3)2':1,H2O:1}},
 {rg:{Fe2O3:1,HCl:6},         pr:{FeCl3:2,H2O:3}},
 {rg:{Fe2O3:1,H2SO4:3},       pr:{'Fe2(SO4)3':1,H2O:3}},
 {rg:{Fe3O4:1,HCl:8},         pr:{FeCl2:1,FeCl3:2,H2O:4}},
 {rg:{CaO:1,HCl:2},           pr:{CaCl2:1,H2O:1}},
 {rg:{CaO:1,H2SO4:1},         pr:{CaSO4:1,H2O:1}},
 {rg:{Na2O:1,HCl:2},          pr:{NaCl:2,H2O:1}},
 {rg:{Na2O:1,H2SO4:1},        pr:{Na2SO4:1,H2O:1}},
 {rg:{K2O:1,HCl:2},           pr:{KCl:2,H2O:1}},
 {rg:{Al2O3:1,HCl:6},         pr:{AlCl3:2,H2O:3}},
 {rg:{Al2O3:1,H2SO4:3},       pr:{'Al2(SO4)3':1,H2O:3}},

 /* ---------- 8. OXIT BAZƠ TAN + NƯỚC → kiềm ---------- */
 {rg:{CaO:1,H2O:1},           pr:{'Ca(OH)2':1}, exo:1, obs:'Quicklime slakes in water, releasing lots of heat — the water may boil.'},
 {rg:{Na2O:1,H2O:1},          pr:{NaOH:2},      exo:1},
 {rg:{K2O:1,H2O:1},           pr:{KOH:2},       exo:1},

 /* ---------- 9. OXIT AXIT + NƯỚC → axit ---------- */
 {rg:{P2O5:1,H2O:3},          pr:{H3PO4:2}},

 /* ---------- 10. OXIT AXIT + KIỀM ---------- */
 {rg:{CO2:1,NaOH:2},          pr:{Na2CO3:1,H2O:1}},
 {rg:{CO2:1,NaOH:1},          pr:{NaHCO3:1}},
 {rg:{CO2:1,KOH:2},           pr:{K2CO3:1,H2O:1}},
 {rg:{CO2:1,'Ca(OH)2':1},     pr:{CaCO3:1,H2O:1}, obs:'Limewater turns milky with a white CaCO₃ precipitate.'},
 {rg:{SO2:1,NaOH:2},          pr:{Na2SO3:1,H2O:1}},
 {rg:{P2O5:1,NaOH:6},         pr:{Na3PO4:2,H2O:3}},
 {rg:{NaHCO3:1,NaOH:1},       pr:{Na2CO3:1,H2O:1}},

 /* ---------- 11. OXIT BAZƠ + OXIT AXIT → muối ---------- */
 {rg:{CaO:1,CO2:1},           pr:{CaCO3:1}},         // vôi sống để lâu hoá đá
 {rg:{Na2O:1,CO2:1},          pr:{Na2CO3:1}},
 {rg:{K2O:1,CO2:1},           pr:{K2CO3:1}},

 /* ---------- 12. MUỐI + AXIT ---------- */
 {rg:{Na2CO3:1,HCl:2},        pr:{NaCl:2,H2O:1,CO2:1}},
 {rg:{Na2CO3:1,H2SO4:1},      pr:{Na2SO4:1,H2O:1,CO2:1}},
 {rg:{Na2CO3:1,HNO3:2},       pr:{NaNO3:2,H2O:1,CO2:1}},
 {rg:{K2CO3:1,HCl:2},         pr:{KCl:2,H2O:1,CO2:1}},
 {rg:{NaHCO3:1,HCl:1},        pr:{NaCl:1,H2O:1,CO2:1}},
 {rg:{NaHCO3:2,H2SO4:1},      pr:{Na2SO4:1,H2O:2,CO2:2}},
 {rg:{CaCO3:1,HCl:2},         pr:{CaCl2:1,H2O:1,CO2:1}, obs:'Limestone fizzes vigorously — CO₂ gas escapes.'},
 {rg:{CaCO3:1,H2SO4:1},       pr:{CaSO4:1,H2O:1,CO2:1}},
 {rg:{BaCO3:1,HCl:2},         pr:{BaCl2:1,H2O:1,CO2:1}},
 {rg:{BaCO3:1,H2SO4:1},       pr:{BaSO4:1,H2O:1,CO2:1}},
 {rg:{Na2SO3:1,HCl:2},        pr:{NaCl:2,H2O:1,SO2:1}},
 {rg:{BaCl2:1,H2SO4:1},       pr:{BaSO4:1,HCl:2}, obs:'White BaSO₄ precipitate forms — the classic test for sulfate ions.'},
 {rg:{AgNO3:1,HCl:1},         pr:{AgCl:1,HNO3:1}, obs:'White AgCl precipitate forms.'},
 // điều chế clo trong phòng thí nghiệm
 {rg:{MnO2:1,HCl:4},          pr:{MnCl2:1,Cl2:1,H2O:2}, heat:1, tag:{HCl:'đặc'}},

 /* ---------- 13. MUỐI + BAZƠ → kết tủa ---------- */
 {rg:{CuSO4:1,NaOH:2},        pr:{'Cu(OH)2':1,Na2SO4:1}, obs:'Blue Cu(OH)₂ precipitate forms.'},
 {rg:{CuSO4:1,KOH:2},         pr:{'Cu(OH)2':1,K2SO4:1}},
 {rg:{CuCl2:1,NaOH:2},        pr:{'Cu(OH)2':1,NaCl:2}},
 {rg:{CuCl2:1,KOH:2},         pr:{'Cu(OH)2':1,KCl:2}},
 {rg:{'Cu(NO3)2':1,NaOH:2},   pr:{'Cu(OH)2':1,NaNO3:2}},
 {rg:{FeCl3:1,NaOH:3},        pr:{'Fe(OH)3':1,NaCl:3}, obs:'Reddish-brown Fe(OH)₃ precipitate forms.'},
 {rg:{FeCl3:1,KOH:3},         pr:{'Fe(OH)3':1,KCl:3}},
 {rg:{'Fe2(SO4)3':1,NaOH:6},  pr:{'Fe(OH)3':2,Na2SO4:3}},
 {rg:{FeCl2:1,NaOH:2},        pr:{'Fe(OH)2':1,NaCl:2}},
 {rg:{FeSO4:1,NaOH:2},        pr:{'Fe(OH)2':1,Na2SO4:1}},
 {rg:{MgCl2:1,NaOH:2},        pr:{'Mg(OH)2':1,NaCl:2}},
 {rg:{MgSO4:1,NaOH:2},        pr:{'Mg(OH)2':1,Na2SO4:1}},
 {rg:{AlCl3:1,NaOH:3},        pr:{'Al(OH)3':1,NaCl:3}},
 {rg:{'Al2(SO4)3':1,NaOH:6},  pr:{'Al(OH)3':2,Na2SO4:3}},
 {rg:{ZnCl2:1,NaOH:2},        pr:{'Zn(OH)2':1,NaCl:2}},
 {rg:{ZnSO4:1,NaOH:2},        pr:{'Zn(OH)2':1,Na2SO4:1}},
 {rg:{Na2CO3:1,'Ca(OH)2':1},  pr:{CaCO3:1,NaOH:2}},
 {rg:{NH4Cl:1,NaOH:1},        pr:{NaCl:1,NH3:1,H2O:1}},   // điều chế amoniac

 /* ---------- 14. MUỐI + MUỐI ---------- */
 {rg:{AgNO3:1,NaCl:1},        pr:{AgCl:1,NaNO3:1}, obs:'Two clear solutions mix to form a white AgCl precipitate.'},
 {rg:{AgNO3:1,KCl:1},         pr:{AgCl:1,KNO3:1}},
 {rg:{AgNO3:2,CuCl2:1},       pr:{AgCl:2,'Cu(NO3)2':1}},
 {rg:{BaCl2:1,Na2SO4:1},      pr:{BaSO4:1,NaCl:2}},
 {rg:{BaCl2:1,K2SO4:1},       pr:{BaSO4:1,KCl:2}},
 {rg:{BaCl2:1,MgSO4:1},       pr:{BaSO4:1,MgCl2:1}},
 {rg:{BaCl2:1,ZnSO4:1},       pr:{BaSO4:1,ZnCl2:1}},
 {rg:{BaCl2:1,FeSO4:1},       pr:{BaSO4:1,FeCl2:1}},
 {rg:{BaCl2:1,CuSO4:1},       pr:{BaSO4:1,CuCl2:1}},
 {rg:{BaCl2:1,Na2CO3:1},      pr:{BaCO3:1,NaCl:2}},
 {rg:{Na2CO3:1,CaCl2:1},      pr:{CaCO3:1,NaCl:2}},
 {rg:{K2CO3:1,CaCl2:1},       pr:{CaCO3:1,KCl:2}},
 {rg:{Na2SO4:1,CaCl2:1},      pr:{CaSO4:1,NaCl:2}},

 /* ---------- 15. NHIỆT PHÂN ---------- */
 // bazơ không tan bị nhiệt phân thành oxit + nước: đun là chạy, kể cả kết tủa còn nằm trong nước (không cần lọc ra nung khô)
 {rg:{'Cu(OH)2':1},           pr:{CuO:1,H2O:1},          heat:1, obs:'Blue precipitate turns black when heated — forming CuO.'},
 {rg:{'Fe(OH)3':2},           pr:{Fe2O3:1,H2O:3},        heat:1, obs:'Reddish-brown Fe(OH)₃ decomposes on heating into reddish-brown Fe₂O₃.'},
 {rg:{'Mg(OH)2':1},           pr:{MgO:1,H2O:1},          heat:1, obs:'White Mg(OH)₂ decomposes on heating into white MgO powder.'},
 {rg:{'Zn(OH)2':1},           pr:{ZnO:1,H2O:1},          heat:1, obs:'White Zn(OH)₂ decomposes on heating into ZnO (yellow while hot, white when cool).'},
 {rg:{'Al(OH)3':2},           pr:{Al2O3:1,H2O:3},        heat:1, obs:'Gelatinous white Al(OH)₃ decomposes on heating into white Al₂O₃ powder.'},
 {rg:{CaCO3:1},               pr:{CaO:1,CO2:1},          heat:1, dry:1},
 {rg:{NaHCO3:2},              pr:{Na2CO3:1,H2O:1,CO2:1}, heat:1},
 {rg:{KMnO4:2},               pr:{O2:1,K2MnO4:1,MnO2:1}, heat:1, dry:1, obs:'Heated potassium permanganate releases oxygen — a glowing splint bursts into flame.'},

 /* ---------- 16. KHỬ OXIT KIM LOẠI (H₂ hoặc C) ---------- */
 {rg:{CuO:1,H2:1},            pr:{Cu:1,H2O:1},   heat:1, dry:1, obs:'Black CuO powder turns brick-red copper as water condenses on the tube wall.'},
 {rg:{ZnO:1,H2:1},            pr:{Zn:1,H2O:1},   heat:1, dry:1},
 {rg:{Fe2O3:1,H2:3},          pr:{Fe:2,H2O:3},   heat:1, dry:1},
 {rg:{Fe3O4:1,H2:4},          pr:{Fe:3,H2O:4},   heat:1, dry:1},
 {rg:{CuO:2,C:1},             pr:{Cu:2,CO2:1},   heat:1, dry:1},
 {rg:{ZnO:2,C:1},             pr:{Zn:2,CO2:1},   heat:1, dry:1},
 {rg:{Fe2O3:2,C:3},           pr:{Fe:4,CO2:3},   heat:1, dry:1},
 {rg:{Fe3O4:1,C:2},           pr:{Fe:3,CO2:2},   heat:1, dry:1},

 /* ---------- 17. HALOGEN ----------
    Kim loại cháy trong lọ khí clo (burn). H₂ + Cl₂ là hai khí → trộn trong cốc, châm lửa. */
 {rg:{Na:2,Cl2:1},            pr:{NaCl:2},   burn:1, exo:1, obs:'Sodium burns brightly in chlorine, producing white fumes of NaCl table salt.'},
 {rg:{K:2,Cl2:1},             pr:{KCl:2},    burn:1, exo:1, obs:'Potassium burns vigorously in chlorine, producing white fumes of KCl.'},
 {rg:{Mg:1,Cl2:1},            pr:{MgCl2:1},  burn:1, exo:1, obs:'Magnesium burns brightly in chlorine, producing white fumes of MgCl₂.'},
 {rg:{Zn:1,Cl2:1},            pr:{ZnCl2:1},  burn:1, exo:1, obs:'Zinc burns in chlorine, producing white fumes of ZnCl₂.'},
 {rg:{Al:2,Cl2:3},            pr:{AlCl3:2},  burn:1, exo:1, obs:'Aluminum burns brightly in chlorine, producing white fumes of AlCl₃.'},
 {rg:{Fe:2,Cl2:3},            pr:{FeCl3:2},  burn:1, exo:1, obs:'Iron burns brightly in chlorine, producing reddish-brown fumes of FeCl₃.'},
 {rg:{Cu:1,Cl2:1},            pr:{CuCl2:1},  burn:1, obs:'Red-hot copper wire burns in chlorine, producing yellowish-brown fumes of CuCl₂.'},
 {rg:{H2:1,Cl2:1},            pr:{HCl:2},    heat:1, obs:'A mixture of hydrogen and chlorine explodes when lit; HCl gas dissolves in water to form acid.'},

 /* ---------- 18. NITƠ ---------- */
 {rg:{N2:1,H2:3},             pr:{NH3:2},    heat:1, cond:'cat., P', rev:1},
 {rg:{NH3:1,HCl:1},           pr:{NH4Cl:1}, obs:'Two colorless gases meet to form thick white NH₄Cl smoke.'},

 /* ---------- 19. ĐƯỜNG GẶP AXIT SUNFURIC ĐẶC ----------
    H₂SO₄ đặc chỉ rút nước chứ không tham gia — SGK ghi nó TRÊN mũi tên.
    Dùng cat: phải có mặt mới chạy, nhưng không bị tiêu hao (nên vẫn cân bằng).  */
 {rg:{C12H22O11:1},           pr:{C:12,H2O:11}, cat:['H2SO4'], tag:{H2SO4:'đặc'}, obs:'Sugar blackens, a porous carbon tower rises up, and hot steam billows out.'},

 /* ---------- 20. ĐIỆN PHÂN ----------
    vent = khí sinh ra ở cực còn lại; game chỉ có MỘT bình nên chỉ hứng được
    một loại khí, khí kia coi như thoát ra ngoài.                            */
 {rg:{H2O:2},                 pr:{H2:2,O2:1},              elec:1, vent:['O2'], last:1, obs:'Both electrodes bubble: H₂ gas at the cathode is twice the volume of O₂ at the anode.'},
 {rg:{CuCl2:1},               pr:{Cu:1,Cl2:1},             elec:1, obs:'The cathode gets coated in red copper; the anode bubbles pungent chlorine gas.'},
 {rg:{CuSO4:2,H2O:2},         pr:{Cu:2,O2:1,H2SO4:2},      elec:1, vent:['O2']},
 {rg:{NaCl:2,H2O:2},          pr:{NaOH:2,H2:1,Cl2:1},      elec:1, cond:'diaphragm', vent:['H2']},

 /* ---------- 21. NƯỚC VÔI Ca(OH)₂ GẶP AXIT VÀ MUỐI ----------
    Ca(OH)₂ cũng là bazơ tan (ít tan): làm được mọi việc NaOH làm với muối có hiđroxit kết tủa.
    CaSO₄ ít tan nên game coi là kết tủa (như H₂SO₄ + Ca(OH)₂ ở nhóm 1).  */
 {rg:{HNO3:2,'Ca(OH)2':1},    pr:{'Ca(NO3)2':1,H2O:2}},
 {rg:{CuSO4:1,'Ca(OH)2':1},   pr:{'Cu(OH)2':1,CaSO4:1}, obs:'Blue Cu(OH)₂ precipitate mixed with white CaSO₄ precipitate.'},
 {rg:{CuCl2:1,'Ca(OH)2':1},   pr:{'Cu(OH)2':1,CaCl2:1}, obs:'Blue Cu(OH)₂ precipitate forms.'},
 {rg:{'Cu(NO3)2':1,'Ca(OH)2':1}, pr:{'Cu(OH)2':1,'Ca(NO3)2':1}},
 {rg:{FeCl3:2,'Ca(OH)2':3},   pr:{'Fe(OH)3':2,CaCl2:3}, obs:'Reddish-brown Fe(OH)₃ precipitate forms.'},
 {rg:{'Fe2(SO4)3':1,'Ca(OH)2':3}, pr:{'Fe(OH)3':2,CaSO4:3}},
 {rg:{FeCl2:1,'Ca(OH)2':1},   pr:{'Fe(OH)2':1,CaCl2:1}, obs:'Greenish-white Fe(OH)₂ precipitate; turns reddish-brown if left in air.'},
 {rg:{FeSO4:1,'Ca(OH)2':1},   pr:{'Fe(OH)2':1,CaSO4:1}},
 {rg:{MgCl2:1,'Ca(OH)2':1},   pr:{'Mg(OH)2':1,CaCl2:1}, obs:'White Mg(OH)₂ precipitate — the way magnesium is harvested from seawater.'},
 {rg:{MgSO4:1,'Ca(OH)2':1},   pr:{'Mg(OH)2':1,CaSO4:1}},
 {rg:{AlCl3:2,'Ca(OH)2':3},   pr:{'Al(OH)3':2,CaCl2:3}, obs:'Gelatinous white Al(OH)₃ precipitate.'},
 {rg:{'Al2(SO4)3':1,'Ca(OH)2':3}, pr:{'Al(OH)3':2,CaSO4:3}},
 {rg:{ZnCl2:1,'Ca(OH)2':1},   pr:{'Zn(OH)2':1,CaCl2:1}},
 {rg:{ZnSO4:1,'Ca(OH)2':1},   pr:{'Zn(OH)2':1,CaSO4:1}},
 {rg:{K2CO3:1,'Ca(OH)2':1},   pr:{CaCO3:1,KOH:2}, obs:'White CaCO₃ precipitate; the remaining solution is alkaline KOH.'},
 {rg:{NH4Cl:2,'Ca(OH)2':1},   pr:{CaCl2:1,NH3:2,H2O:2}, heat:1, obs:'Pungent NH₃ gas is released — the classic lab preparation of ammonia.'},

 /* Từ đây trở xuống: phản ứng bổ sung sau khi rà MỌI cặp chất theo quy tắc SGK lớp 8–9 (trao đổi ion khi có kết tủa /
    khí / nước, dãy hoạt động kim loại, oxit với nước / axit / bazơ, nhiệt phân). Chủ yếu gặp ở ca tự do. */
 /* ---------- 22. AXIT + OXIT BAZƠ, BAZƠ, MUỐI (MỞ RỘNG) ---------- */
 {rg:{Ag2O:1,HCl:2}, pr:{AgCl:2,H2O:1}, obs:'White AgCl precipitate forms.'},
 {rg:{HCl:2,K2SO3:1}, pr:{SO2:1,H2O:1,KCl:2}, obs:'SO₂ gas bubbles out.'},
 {rg:{HCl:2,MgCO3:1}, pr:{CO2:1,H2O:1,MgCl2:1}, obs:'CO₂ gas bubbles out.'},
 {rg:{HCl:2,ZnCO3:1}, pr:{CO2:1,H2O:1,ZnCl2:1}, obs:'CO₂ gas bubbles out.'},
 {rg:{HCl:2,FeCO3:1}, pr:{CO2:1,H2O:1,FeCl2:1}, obs:'CO₂ gas bubbles out.'},
 {rg:{HCl:2,Ag2CO3:1}, pr:{CO2:1,H2O:1,AgCl:2}, obs:'CO₂ gas bubbles out; white AgCl precipitate forms.'},
 {rg:{HCl:2,MnCO3:1}, pr:{CO2:1,H2O:1,MnCl2:1}, obs:'CO₂ gas bubbles out.'},
 {rg:{HCl:2,'Mn(OH)2':1}, pr:{H2O:2,MnCl2:1}},
 {rg:{HCl:2,CaSO3:1}, pr:{SO2:1,H2O:1,CaCl2:1}, obs:'SO₂ gas bubbles out.'},
 {rg:{HCl:2,BaSO3:1}, pr:{SO2:1,H2O:1,BaCl2:1}, obs:'SO₂ gas bubbles out.'},
 {rg:{NH3:2,H2SO4:1}, pr:{'(NH4)2SO4':1}},
 {rg:{K2O:1,H2SO4:1}, pr:{K2SO4:1,H2O:1}},
 {rg:{H2SO4:1,K2CO3:1}, pr:{CO2:1,H2O:1,K2SO4:1}, obs:'CO₂ gas bubbles out.'},
 {rg:{H2SO4:1,Na2SO3:1}, pr:{SO2:1,H2O:1,Na2SO4:1}, obs:'SO₂ gas bubbles out.'},
 {rg:{H2SO4:1,'Ba(NO3)2':1}, pr:{HNO3:2,BaSO4:1}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{H2SO4:1,K2SO3:1}, pr:{SO2:1,H2O:1,K2SO4:1}, obs:'SO₂ gas bubbles out.'},
 {rg:{H2SO4:1,MgCO3:1}, pr:{CO2:1,H2O:1,MgSO4:1}, obs:'CO₂ gas bubbles out.'},
 {rg:{H2SO4:1,ZnCO3:1}, pr:{CO2:1,H2O:1,ZnSO4:1}, obs:'CO₂ gas bubbles out.'},
 {rg:{H2SO4:1,FeCO3:1}, pr:{CO2:1,H2O:1,FeSO4:1}, obs:'CO₂ gas bubbles out.'},
 {rg:{H2SO4:1,CaSO3:1}, pr:{SO2:1,H2O:1,CaSO4:1}, obs:'SO₂ gas bubbles out; CaSO₄ precipitate forms.'},
 {rg:{H2SO4:1,BaSO3:1}, pr:{SO2:1,H2O:1,BaSO4:1}, obs:'SO₂ gas bubbles out; white BaSO₄ precipitate forms.'},
 {rg:{HNO3:1,NaHCO3:1}, pr:{CO2:1,H2O:1,NaNO3:1}, obs:'CO₂ gas bubbles out.'},
 {rg:{HNO3:2,CaCO3:1}, pr:{CO2:1,H2O:1,'Ca(NO3)2':1}, obs:'CO₂ gas bubbles out.'},
 {rg:{HNO3:2,BaCO3:1}, pr:{CO2:1,H2O:1,'Ba(NO3)2':1}, obs:'CO₂ gas bubbles out.'},
 {rg:{MgO:1,HNO3:2}, pr:{'Mg(NO3)2':1,H2O:1}},
 {rg:{ZnO:1,HNO3:2}, pr:{'Zn(NO3)2':1,H2O:1}},
 {rg:{Fe2O3:1,HNO3:6}, pr:{'Fe(NO3)3':2,H2O:3}},
 {rg:{CaO:1,HNO3:2}, pr:{'Ca(NO3)2':1,H2O:1}},
 {rg:{Na2O:1,HNO3:2}, pr:{NaNO3:2,H2O:1}},
 {rg:{HNO3:2,'Cu(OH)2':1}, pr:{H2O:2,'Cu(NO3)2':1}},
 {rg:{HNO3:3,'Fe(OH)3':1}, pr:{H2O:3,'Fe(NO3)3':1}},
 {rg:{NH3:1,HNO3:1}, pr:{NH4NO3:1}},
 {rg:{K2O:1,HNO3:2}, pr:{KNO3:2,H2O:1}},
 {rg:{HNO3:2,K2CO3:1}, pr:{CO2:1,H2O:1,KNO3:2}, obs:'CO₂ gas bubbles out.'},
 {rg:{HNO3:2,Na2SO3:1}, pr:{SO2:1,H2O:1,NaNO3:2}, obs:'SO₂ gas bubbles out.'},
 {rg:{Al2O3:1,HNO3:6}, pr:{'Al(NO3)3':2,H2O:3}},
 {rg:{HNO3:3,'Al(OH)3':1}, pr:{H2O:3,'Al(NO3)3':1}},
 {rg:{HNO3:2,'Mg(OH)2':1}, pr:{H2O:2,'Mg(NO3)2':1}},
 {rg:{HNO3:2,'Zn(OH)2':1}, pr:{H2O:2,'Zn(NO3)2':1}},
 {rg:{Ag2O:1,HNO3:2}, pr:{AgNO3:2,H2O:1}},
 {rg:{HNO3:2,K2SO3:1}, pr:{SO2:1,H2O:1,KNO3:2}, obs:'SO₂ gas bubbles out.'},
 {rg:{HNO3:2,MgCO3:1}, pr:{CO2:1,H2O:1,'Mg(NO3)2':1}, obs:'CO₂ gas bubbles out.'},
 {rg:{HNO3:2,ZnCO3:1}, pr:{CO2:1,H2O:1,'Zn(NO3)2':1}, obs:'CO₂ gas bubbles out.'},
 {rg:{HNO3:2,Ag2CO3:1}, pr:{CO2:1,H2O:1,AgNO3:2}, obs:'CO₂ gas bubbles out.'},
 {rg:{HNO3:2,MnCO3:1}, pr:{CO2:1,H2O:1,'Mn(NO3)2':1}, obs:'CO₂ gas bubbles out.'},
 {rg:{HNO3:2,'Mn(OH)2':1}, pr:{H2O:2,'Mn(NO3)2':1}},
 {rg:{HNO3:2,CaSO3:1}, pr:{SO2:1,H2O:1,'Ca(NO3)2':1}, obs:'SO₂ gas bubbles out.'},
 {rg:{HNO3:2,BaSO3:1}, pr:{SO2:1,H2O:1,'Ba(NO3)2':1}, obs:'SO₂ gas bubbles out.'},
 {rg:{H3PO4:1,KOH:3}, pr:{H2O:3,K3PO4:1}},
 {rg:{H3PO4:2,'Ca(OH)2':3}, pr:{H2O:6,'Ca3(PO4)2':1}, obs:'White Ca₃(PO₄)₂ precipitate forms.'},
 {rg:{H3PO4:2,Na2CO3:3}, pr:{CO2:3,H2O:3,Na3PO4:2}, obs:'CO₂ gas bubbles out.'},
 {rg:{H3PO4:1,NaHCO3:3}, pr:{CO2:3,H2O:3,Na3PO4:1}, obs:'CO₂ gas bubbles out.'},
 {rg:{H3PO4:2,CaCO3:3}, pr:{CO2:3,H2O:3,'Ca3(PO4)2':1}, obs:'CO₂ gas bubbles out; white Ca₃(PO₄)₂ precipitate forms.'},
 {rg:{H3PO4:2,BaCO3:3}, pr:{CO2:3,H2O:3,'Ba3(PO4)2':1}, obs:'CO₂ gas bubbles out; white Ba₃(PO₄)₂ precipitate forms.'},
 {rg:{MgO:3,H3PO4:2}, pr:{'Mg3(PO4)2':1,H2O:3}, obs:'White Mg₃(PO₄)₂ precipitate forms.'},
 {rg:{CuO:3,H3PO4:2}, pr:{'Cu3(PO4)2':1,H2O:3}, obs:'Blue Cu₃(PO₄)₂ precipitate forms.'},
 {rg:{ZnO:3,H3PO4:2}, pr:{'Zn3(PO4)2':1,H2O:3}, obs:'White Zn₃(PO₄)₂ precipitate forms.'},
 {rg:{Fe2O3:1,H3PO4:2}, pr:{FePO4:2,H2O:3}, obs:'Pale yellow FePO₄ precipitate forms.'},
 {rg:{CaO:3,H3PO4:2}, pr:{'Ca3(PO4)2':1,H2O:3}, obs:'White Ca₃(PO₄)₂ precipitate forms.'},
 {rg:{Na2O:3,H3PO4:2}, pr:{Na3PO4:2,H2O:3}},
 {rg:{H3PO4:2,'Cu(OH)2':3}, pr:{H2O:6,'Cu3(PO4)2':1}, obs:'Blue Cu₃(PO₄)₂ precipitate forms.'},
 {rg:{H3PO4:1,'Fe(OH)3':1}, pr:{H2O:3,FePO4:1}, obs:'Pale yellow FePO₄ precipitate forms.'},
 {rg:{H3PO4:2,'Fe(OH)2':3}, pr:{H2O:6,'Fe3(PO4)2':1}, obs:'Fe₃(PO₄)₂ precipitate forms.'},
 {rg:{K2O:3,H3PO4:2}, pr:{K3PO4:2,H2O:3}},
 {rg:{H3PO4:2,K2CO3:3}, pr:{CO2:3,H2O:3,K3PO4:2}, obs:'CO₂ gas bubbles out.'},
 {rg:{H3PO4:2,Na2SO3:3}, pr:{SO2:3,H2O:3,Na3PO4:2}, obs:'SO₂ gas bubbles out.'},
 {rg:{Al2O3:1,H3PO4:2}, pr:{AlPO4:2,H2O:3}, obs:'White AlPO₄ precipitate forms.'},
 {rg:{H3PO4:1,'Al(OH)3':1}, pr:{H2O:3,AlPO4:1}, obs:'White AlPO₄ precipitate forms.'},
 {rg:{H3PO4:2,'Mg(OH)2':3}, pr:{H2O:6,'Mg3(PO4)2':1}, obs:'White Mg₃(PO₄)₂ precipitate forms.'},
 {rg:{H3PO4:2,'Zn(OH)2':3}, pr:{H2O:6,'Zn3(PO4)2':1}, obs:'White Zn₃(PO₄)₂ precipitate forms.'},
 {rg:{Ag2O:3,H3PO4:2}, pr:{Ag3PO4:2,H2O:3}, obs:'Yellow Ag₃PO₄ precipitate forms.'},
 {rg:{H3PO4:2,K2SO3:3}, pr:{SO2:3,H2O:3,K3PO4:2}, obs:'SO₂ gas bubbles out.'},
 {rg:{H3PO4:2,MgCO3:3}, pr:{CO2:3,H2O:3,'Mg3(PO4)2':1}, obs:'CO₂ gas bubbles out; white Mg₃(PO₄)₂ precipitate forms.'},
 {rg:{H3PO4:2,ZnCO3:3}, pr:{CO2:3,H2O:3,'Zn3(PO4)2':1}, obs:'CO₂ gas bubbles out; white Zn₃(PO₄)₂ precipitate forms.'},
 {rg:{H3PO4:2,FeCO3:3}, pr:{CO2:3,H2O:3,'Fe3(PO4)2':1}, obs:'CO₂ gas bubbles out; Fe₃(PO₄)₂ precipitate forms.'},
 {rg:{H3PO4:2,Ag2CO3:3}, pr:{CO2:3,H2O:3,Ag3PO4:2}, obs:'CO₂ gas bubbles out; yellow Ag₃PO₄ precipitate forms.'},
 {rg:{H3PO4:2,MnCO3:3}, pr:{CO2:3,H2O:3,'Mn3(PO4)2':1}, obs:'CO₂ gas bubbles out; Mn₃(PO₄)₂ precipitate forms.'},
 {rg:{H3PO4:2,'Mn(OH)2':3}, pr:{H2O:6,'Mn3(PO4)2':1}, obs:'Mn₃(PO₄)₂ precipitate forms.'},
 {rg:{H3PO4:2,CaSO3:3}, pr:{SO2:3,H2O:3,'Ca3(PO4)2':1}, obs:'SO₂ gas bubbles out; white Ca₃(PO₄)₂ precipitate forms.'},
 {rg:{H3PO4:2,BaSO3:3}, pr:{SO2:3,H2O:3,'Ba3(PO4)2':1}, obs:'SO₂ gas bubbles out; white Ba₃(PO₄)₂ precipitate forms.'},

 /* ---------- 23. KIỀM + MUỐI (MỞ RỘNG) ---------- */
 {rg:{NaOH:2,AgNO3:2}, pr:{NaNO3:2,Ag2O:1,H2O:1}, obs:'Dark brown Ag₂O precipitate forms.'},
 {rg:{NaOH:2,MnCl2:1}, pr:{NaCl:2,'Mn(OH)2':1}, obs:'White Mn(OH)₂ precipitate forms.'},
 {rg:{NaOH:2,'Mg(NO3)2':1}, pr:{NaNO3:2,'Mg(OH)2':1}, obs:'White Mg(OH)₂ precipitate forms.'},
 {rg:{NaOH:2,'Zn(NO3)2':1}, pr:{NaNO3:2,'Zn(OH)2':1}, obs:'White Zn(OH)₂ precipitate forms.'},
 {rg:{NaOH:2,'Fe(NO3)2':1}, pr:{NaNO3:2,'Fe(OH)2':1}, obs:'Greenish-white Fe(OH)₂ precipitate forms.'},
 {rg:{NaOH:3,'Fe(NO3)3':1}, pr:{NaNO3:3,'Fe(OH)3':1}, obs:'Reddish-brown Fe(OH)₃ precipitate forms.'},
 {rg:{NaOH:3,'Al(NO3)3':1}, pr:{NaNO3:3,'Al(OH)3':1}, obs:'Gelatinous white Al(OH)₃ precipitate forms.'},
 {rg:{NaOH:2,'Mn(NO3)2':1}, pr:{NaNO3:2,'Mn(OH)2':1}, obs:'White Mn(OH)₂ precipitate forms.'},
 {rg:{NaOH:1,NH4NO3:1}, pr:{NaNO3:1,NH3:1,H2O:1}, obs:'Pungent NH₃ gas is released.'},
 {rg:{NaOH:2,'(NH4)2SO4':1}, pr:{Na2SO4:1,NH3:2,H2O:2}, obs:'Pungent NH₃ gas is released.'},
 {rg:{KOH:2,MgCl2:1}, pr:{KCl:2,'Mg(OH)2':1}, obs:'White Mg(OH)₂ precipitate forms.'},
 {rg:{KOH:3,AlCl3:1}, pr:{KCl:3,'Al(OH)3':1}, obs:'Gelatinous white Al(OH)₃ precipitate forms.'},
 {rg:{KOH:2,ZnCl2:1}, pr:{KCl:2,'Zn(OH)2':1}, obs:'White Zn(OH)₂ precipitate forms.'},
 {rg:{KOH:2,FeCl2:1}, pr:{KCl:2,'Fe(OH)2':1}, obs:'Greenish-white Fe(OH)₂ precipitate forms.'},
 {rg:{KOH:2,MgSO4:1}, pr:{K2SO4:1,'Mg(OH)2':1}, obs:'White Mg(OH)₂ precipitate forms.'},
 {rg:{KOH:2,ZnSO4:1}, pr:{K2SO4:1,'Zn(OH)2':1}, obs:'White Zn(OH)₂ precipitate forms.'},
 {rg:{KOH:2,FeSO4:1}, pr:{K2SO4:1,'Fe(OH)2':1}, obs:'Greenish-white Fe(OH)₂ precipitate forms.'},
 {rg:{KOH:2,AgNO3:2}, pr:{KNO3:2,Ag2O:1,H2O:1}, obs:'Dark brown Ag₂O precipitate forms.'},
 {rg:{KOH:2,'Cu(NO3)2':1}, pr:{KNO3:2,'Cu(OH)2':1}, obs:'Blue Cu(OH)₂ precipitate forms.'},
 {rg:{KOH:1,NH4Cl:1}, pr:{KCl:1,NH3:1,H2O:1}, obs:'Pungent NH₃ gas is released.'},
 {rg:{KOH:2,MnCl2:1}, pr:{KCl:2,'Mn(OH)2':1}, obs:'White Mn(OH)₂ precipitate forms.'},
 {rg:{KOH:6,'Al2(SO4)3':1}, pr:{K2SO4:3,'Al(OH)3':2}, obs:'Gelatinous white Al(OH)₃ precipitate forms.'},
 {rg:{KOH:6,'Fe2(SO4)3':1}, pr:{K2SO4:3,'Fe(OH)3':2}, obs:'Reddish-brown Fe(OH)₃ precipitate forms.'},
 {rg:{KOH:2,'Mg(NO3)2':1}, pr:{KNO3:2,'Mg(OH)2':1}, obs:'White Mg(OH)₂ precipitate forms.'},
 {rg:{KOH:2,'Zn(NO3)2':1}, pr:{KNO3:2,'Zn(OH)2':1}, obs:'White Zn(OH)₂ precipitate forms.'},
 {rg:{KOH:2,'Fe(NO3)2':1}, pr:{KNO3:2,'Fe(OH)2':1}, obs:'Greenish-white Fe(OH)₂ precipitate forms.'},
 {rg:{KOH:3,'Fe(NO3)3':1}, pr:{KNO3:3,'Fe(OH)3':1}, obs:'Reddish-brown Fe(OH)₃ precipitate forms.'},
 {rg:{KOH:3,'Al(NO3)3':1}, pr:{KNO3:3,'Al(OH)3':1}, obs:'Gelatinous white Al(OH)₃ precipitate forms.'},
 {rg:{KOH:2,'Mn(NO3)2':1}, pr:{KNO3:2,'Mn(OH)2':1}, obs:'White Mn(OH)₂ precipitate forms.'},
 {rg:{KOH:1,NH4NO3:1}, pr:{KNO3:1,NH3:1,H2O:1}, obs:'Pungent NH₃ gas is released.'},
 {rg:{KOH:2,'(NH4)2SO4':1}, pr:{K2SO4:1,NH3:2,H2O:2}, obs:'Pungent NH₃ gas is released.'},
 {rg:{'Ca(OH)2':1,AgNO3:2}, pr:{'Ca(NO3)2':1,Ag2O:1,H2O:1}, obs:'Dark brown Ag₂O precipitate forms.'},
 {rg:{'Ca(OH)2':1,MnCl2:1}, pr:{CaCl2:1,'Mn(OH)2':1}, obs:'White Mn(OH)₂ precipitate forms.'},
 {rg:{'Ca(OH)2':1,Na2SO3:1}, pr:{CaSO3:1,NaOH:2}, obs:'White CaSO₃ precipitate forms.'},
 {rg:{'Ca(OH)2':3,Na3PO4:2}, pr:{'Ca3(PO4)2':1,NaOH:6}, obs:'White Ca₃(PO₄)₂ precipitate forms.'},
 {rg:{'Ca(OH)2':1,'Mg(NO3)2':1}, pr:{'Ca(NO3)2':1,'Mg(OH)2':1}, obs:'White Mg(OH)₂ precipitate forms.'},
 {rg:{'Ca(OH)2':1,'Zn(NO3)2':1}, pr:{'Ca(NO3)2':1,'Zn(OH)2':1}, obs:'White Zn(OH)₂ precipitate forms.'},
 {rg:{'Ca(OH)2':1,'Fe(NO3)2':1}, pr:{'Ca(NO3)2':1,'Fe(OH)2':1}, obs:'Greenish-white Fe(OH)₂ precipitate forms.'},
 {rg:{'Ca(OH)2':3,'Fe(NO3)3':2}, pr:{'Ca(NO3)2':3,'Fe(OH)3':2}, obs:'Reddish-brown Fe(OH)₃ precipitate forms.'},
 {rg:{'Ca(OH)2':3,'Al(NO3)3':2}, pr:{'Ca(NO3)2':3,'Al(OH)3':2}, obs:'Gelatinous white Al(OH)₃ precipitate forms.'},
 {rg:{'Ca(OH)2':1,'Mn(NO3)2':1}, pr:{'Ca(NO3)2':1,'Mn(OH)2':1}, obs:'White Mn(OH)₂ precipitate forms.'},
 {rg:{'Ca(OH)2':1,NH4NO3:2}, pr:{'Ca(NO3)2':1,NH3:2,H2O:2}, obs:'Pungent NH₃ gas is released.'},
 {rg:{'Ca(OH)2':1,'(NH4)2SO4':1}, pr:{CaSO4:1,NH3:2,H2O:2}, obs:'CaSO₄ precipitate forms; pungent NH₃ gas is released.'},
 {rg:{'Ca(OH)2':3,K3PO4:2}, pr:{'Ca3(PO4)2':1,KOH:6}, obs:'White Ca₃(PO₄)₂ precipitate forms.'},
 {rg:{'Ca(OH)2':1,K2SO3:1}, pr:{CaSO3:1,KOH:2}, obs:'White CaSO₃ precipitate forms.'},

 /* ---------- 24. MUỐI + MUỐI (MỞ RỘNG) ---------- */
 {rg:{CaCl2:1,AgNO3:2}, pr:{'Ca(NO3)2':1,AgCl:2}, obs:'White AgCl precipitate forms.'},
 {rg:{CaCl2:1,Na2SO3:1}, pr:{CaSO3:1,NaCl:2}, obs:'White CaSO₃ precipitate forms.'},
 {rg:{CaCl2:3,Na3PO4:2}, pr:{'Ca3(PO4)2':1,NaCl:6}, obs:'White Ca₃(PO₄)₂ precipitate forms.'},
 {rg:{CaCl2:3,K3PO4:2}, pr:{'Ca3(PO4)2':1,KCl:6}, obs:'White Ca₃(PO₄)₂ precipitate forms.'},
 {rg:{CaCl2:1,K2SO3:1}, pr:{CaSO3:1,KCl:2}, obs:'White CaSO₃ precipitate forms.'},
 {rg:{'Ca(NO3)2':1,Na2CO3:1}, pr:{CaCO3:1,NaNO3:2}, obs:'CaCO₃ precipitate forms.'},
 {rg:{'Ca(NO3)2':1,K2CO3:1}, pr:{CaCO3:1,KNO3:2}, obs:'CaCO₃ precipitate forms.'},
 {rg:{'Ca(NO3)2':1,Na2SO3:1}, pr:{CaSO3:1,NaNO3:2}, obs:'White CaSO₃ precipitate forms.'},
 {rg:{'Ca(NO3)2':3,Na3PO4:2}, pr:{'Ca3(PO4)2':1,NaNO3:6}, obs:'White Ca₃(PO₄)₂ precipitate forms.'},
 {rg:{'Ca(NO3)2':3,K3PO4:2}, pr:{'Ca3(PO4)2':1,KNO3:6}, obs:'White Ca₃(PO₄)₂ precipitate forms.'},
 {rg:{'Ca(NO3)2':1,K2SO3:1}, pr:{CaSO3:1,KNO3:2}, obs:'White CaSO₃ precipitate forms.'},
 {rg:{MgCl2:1,AgNO3:2}, pr:{'Mg(NO3)2':1,AgCl:2}, obs:'White AgCl precipitate forms.'},
 {rg:{MgCl2:1,Na2CO3:1}, pr:{MgCO3:1,NaCl:2}, obs:'White MgCO₃ precipitate forms.'},
 {rg:{MgCl2:1,K2CO3:1}, pr:{MgCO3:1,KCl:2}, obs:'White MgCO₃ precipitate forms.'},
 {rg:{MgCl2:3,Na3PO4:2}, pr:{'Mg3(PO4)2':1,NaCl:6}, obs:'White Mg₃(PO₄)₂ precipitate forms.'},
 {rg:{MgCl2:3,K3PO4:2}, pr:{'Mg3(PO4)2':1,KCl:6}, obs:'White Mg₃(PO₄)₂ precipitate forms.'},
 {rg:{AlCl3:1,AgNO3:3}, pr:{'Al(NO3)3':1,AgCl:3}, obs:'White AgCl precipitate forms.'},
 {rg:{AlCl3:1,Na3PO4:1}, pr:{AlPO4:1,NaCl:3}, obs:'White AlPO₄ precipitate forms.'},
 {rg:{AlCl3:1,K3PO4:1}, pr:{AlPO4:1,KCl:3}, obs:'White AlPO₄ precipitate forms.'},
 {rg:{ZnCl2:1,AgNO3:2}, pr:{'Zn(NO3)2':1,AgCl:2}, obs:'White AgCl precipitate forms.'},
 {rg:{ZnCl2:1,Na2CO3:1}, pr:{ZnCO3:1,NaCl:2}, obs:'White ZnCO₃ precipitate forms.'},
 {rg:{ZnCl2:1,K2CO3:1}, pr:{ZnCO3:1,KCl:2}, obs:'White ZnCO₃ precipitate forms.'},
 {rg:{ZnCl2:3,Na3PO4:2}, pr:{'Zn3(PO4)2':1,NaCl:6}, obs:'White Zn₃(PO₄)₂ precipitate forms.'},
 {rg:{ZnCl2:3,K3PO4:2}, pr:{'Zn3(PO4)2':1,KCl:6}, obs:'White Zn₃(PO₄)₂ precipitate forms.'},
 {rg:{FeCl2:1,AgNO3:2}, pr:{'Fe(NO3)2':1,AgCl:2}, obs:'White AgCl precipitate forms.'},
 {rg:{FeCl2:1,Na2CO3:1}, pr:{FeCO3:1,NaCl:2}, obs:'FeCO₃ precipitate forms.'},
 {rg:{FeCl2:1,K2CO3:1}, pr:{FeCO3:1,KCl:2}, obs:'FeCO₃ precipitate forms.'},
 {rg:{FeCl2:3,Na3PO4:2}, pr:{'Fe3(PO4)2':1,NaCl:6}, obs:'Fe₃(PO₄)₂ precipitate forms.'},
 {rg:{FeCl2:3,K3PO4:2}, pr:{'Fe3(PO4)2':1,KCl:6}, obs:'Fe₃(PO₄)₂ precipitate forms.'},
 {rg:{FeCl3:1,AgNO3:3}, pr:{'Fe(NO3)3':1,AgCl:3}, obs:'White AgCl precipitate forms.'},
 {rg:{FeCl3:1,Na3PO4:1}, pr:{FePO4:1,NaCl:3}, obs:'Pale yellow FePO₄ precipitate forms.'},
 {rg:{FeCl3:1,K3PO4:1}, pr:{FePO4:1,KCl:3}, obs:'Pale yellow FePO₄ precipitate forms.'},
 {rg:{CuCl2:3,Na3PO4:2}, pr:{'Cu3(PO4)2':1,NaCl:6}, obs:'Blue Cu₃(PO₄)₂ precipitate forms.'},
 {rg:{CuCl2:3,K3PO4:2}, pr:{'Cu3(PO4)2':1,KCl:6}, obs:'Blue Cu₃(PO₄)₂ precipitate forms.'},
 {rg:{BaCl2:1,AgNO3:2}, pr:{'Ba(NO3)2':1,AgCl:2}, obs:'White AgCl precipitate forms.'},
 {rg:{BaCl2:1,K2CO3:1}, pr:{BaCO3:1,KCl:2}, obs:'White BaCO₃ precipitate forms.'},
 {rg:{BaCl2:1,Na2SO3:1}, pr:{BaSO3:1,NaCl:2}, obs:'White BaSO₃ precipitate forms.'},
 {rg:{BaCl2:3,Na3PO4:2}, pr:{'Ba3(PO4)2':1,NaCl:6}, obs:'White Ba₃(PO₄)₂ precipitate forms.'},
 {rg:{BaCl2:3,'Al2(SO4)3':1}, pr:{BaSO4:3,AlCl3:2}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{BaCl2:3,'Fe2(SO4)3':1}, pr:{BaSO4:3,FeCl3:2}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{BaCl2:1,'(NH4)2SO4':1}, pr:{BaSO4:1,NH4Cl:2}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{BaCl2:3,K3PO4:2}, pr:{'Ba3(PO4)2':1,KCl:6}, obs:'White Ba₃(PO₄)₂ precipitate forms.'},
 {rg:{BaCl2:1,K2SO3:1}, pr:{BaSO3:1,KCl:2}, obs:'White BaSO₃ precipitate forms.'},
 {rg:{Na2SO4:1,'Ba(NO3)2':1}, pr:{NaNO3:2,BaSO4:1}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{K2SO4:1,'Ba(NO3)2':1}, pr:{KNO3:2,BaSO4:1}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{MgSO4:1,Na2CO3:1}, pr:{MgCO3:1,Na2SO4:1}, obs:'White MgCO₃ precipitate forms.'},
 {rg:{MgSO4:1,K2CO3:1}, pr:{MgCO3:1,K2SO4:1}, obs:'White MgCO₃ precipitate forms.'},
 {rg:{MgSO4:3,Na3PO4:2}, pr:{'Mg3(PO4)2':1,Na2SO4:3}, obs:'White Mg₃(PO₄)₂ precipitate forms.'},
 {rg:{MgSO4:1,'Ba(NO3)2':1}, pr:{'Mg(NO3)2':1,BaSO4:1}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{MgSO4:3,K3PO4:2}, pr:{'Mg3(PO4)2':1,K2SO4:3}, obs:'White Mg₃(PO₄)₂ precipitate forms.'},
 {rg:{ZnSO4:1,Na2CO3:1}, pr:{ZnCO3:1,Na2SO4:1}, obs:'White ZnCO₃ precipitate forms.'},
 {rg:{ZnSO4:1,K2CO3:1}, pr:{ZnCO3:1,K2SO4:1}, obs:'White ZnCO₃ precipitate forms.'},
 {rg:{ZnSO4:3,Na3PO4:2}, pr:{'Zn3(PO4)2':1,Na2SO4:3}, obs:'White Zn₃(PO₄)₂ precipitate forms.'},
 {rg:{ZnSO4:1,'Ba(NO3)2':1}, pr:{'Zn(NO3)2':1,BaSO4:1}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{ZnSO4:3,K3PO4:2}, pr:{'Zn3(PO4)2':1,K2SO4:3}, obs:'White Zn₃(PO₄)₂ precipitate forms.'},
 {rg:{FeSO4:1,Na2CO3:1}, pr:{FeCO3:1,Na2SO4:1}, obs:'FeCO₃ precipitate forms.'},
 {rg:{FeSO4:1,K2CO3:1}, pr:{FeCO3:1,K2SO4:1}, obs:'FeCO₃ precipitate forms.'},
 {rg:{FeSO4:3,Na3PO4:2}, pr:{'Fe3(PO4)2':1,Na2SO4:3}, obs:'Fe₃(PO₄)₂ precipitate forms.'},
 {rg:{FeSO4:1,'Ba(NO3)2':1}, pr:{'Fe(NO3)2':1,BaSO4:1}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{FeSO4:3,K3PO4:2}, pr:{'Fe3(PO4)2':1,K2SO4:3}, obs:'Fe₃(PO₄)₂ precipitate forms.'},
 {rg:{CuSO4:3,Na3PO4:2}, pr:{'Cu3(PO4)2':1,Na2SO4:3}, obs:'Blue Cu₃(PO₄)₂ precipitate forms.'},
 {rg:{CuSO4:1,'Ba(NO3)2':1}, pr:{'Cu(NO3)2':1,BaSO4:1}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{CuSO4:3,K3PO4:2}, pr:{'Cu3(PO4)2':1,K2SO4:3}, obs:'Blue Cu₃(PO₄)₂ precipitate forms.'},
 {rg:{AgNO3:2,Na2CO3:1}, pr:{Ag2CO3:1,NaNO3:2}, obs:'Pale yellow Ag₂CO₃ precipitate forms.'},
 {rg:{AgNO3:1,NH4Cl:1}, pr:{AgCl:1,NH4NO3:1}, obs:'White AgCl precipitate forms.'},
 {rg:{AgNO3:2,MnCl2:1}, pr:{AgCl:2,'Mn(NO3)2':1}, obs:'White AgCl precipitate forms.'},
 {rg:{AgNO3:2,K2CO3:1}, pr:{Ag2CO3:1,KNO3:2}, obs:'Pale yellow Ag₂CO₃ precipitate forms.'},
 {rg:{AgNO3:3,Na3PO4:1}, pr:{Ag3PO4:1,NaNO3:3}, obs:'Yellow Ag₃PO₄ precipitate forms.'},
 {rg:{AgNO3:3,K3PO4:1}, pr:{Ag3PO4:1,KNO3:3}, obs:'Yellow Ag₃PO₄ precipitate forms.'},
 {rg:{'Cu(NO3)2':3,Na3PO4:2}, pr:{'Cu3(PO4)2':1,NaNO3:6}, obs:'Blue Cu₃(PO₄)₂ precipitate forms.'},
 {rg:{'Cu(NO3)2':3,K3PO4:2}, pr:{'Cu3(PO4)2':1,KNO3:6}, obs:'Blue Cu₃(PO₄)₂ precipitate forms.'},
 {rg:{Na2CO3:1,MnCl2:1}, pr:{NaCl:2,MnCO3:1}, obs:'MnCO₃ precipitate forms.'},
 {rg:{Na2CO3:1,'Mg(NO3)2':1}, pr:{NaNO3:2,MgCO3:1}, obs:'White MgCO₃ precipitate forms.'},
 {rg:{Na2CO3:1,'Zn(NO3)2':1}, pr:{NaNO3:2,ZnCO3:1}, obs:'White ZnCO₃ precipitate forms.'},
 {rg:{Na2CO3:1,'Fe(NO3)2':1}, pr:{NaNO3:2,FeCO3:1}, obs:'FeCO₃ precipitate forms.'},
 {rg:{Na2CO3:1,'Ba(NO3)2':1}, pr:{NaNO3:2,BaCO3:1}, obs:'White BaCO₃ precipitate forms.'},
 {rg:{Na2CO3:1,'Mn(NO3)2':1}, pr:{NaNO3:2,MnCO3:1}, obs:'MnCO₃ precipitate forms.'},
 {rg:{MnCl2:1,K2CO3:1}, pr:{MnCO3:1,KCl:2}, obs:'MnCO₃ precipitate forms.'},
 {rg:{MnCl2:3,Na3PO4:2}, pr:{'Mn3(PO4)2':1,NaCl:6}, obs:'Mn₃(PO₄)₂ precipitate forms.'},
 {rg:{MnCl2:3,K3PO4:2}, pr:{'Mn3(PO4)2':1,KCl:6}, obs:'Mn₃(PO₄)₂ precipitate forms.'},
 {rg:{K2CO3:1,'Mg(NO3)2':1}, pr:{KNO3:2,MgCO3:1}, obs:'White MgCO₃ precipitate forms.'},
 {rg:{K2CO3:1,'Zn(NO3)2':1}, pr:{KNO3:2,ZnCO3:1}, obs:'White ZnCO₃ precipitate forms.'},
 {rg:{K2CO3:1,'Fe(NO3)2':1}, pr:{KNO3:2,FeCO3:1}, obs:'FeCO₃ precipitate forms.'},
 {rg:{K2CO3:1,'Ba(NO3)2':1}, pr:{KNO3:2,BaCO3:1}, obs:'White BaCO₃ precipitate forms.'},
 {rg:{K2CO3:1,'Mn(NO3)2':1}, pr:{KNO3:2,MnCO3:1}, obs:'MnCO₃ precipitate forms.'},
 {rg:{Na2SO3:1,'Ba(NO3)2':1}, pr:{NaNO3:2,BaSO3:1}, obs:'White BaSO₃ precipitate forms.'},
 {rg:{Na3PO4:2,'Al2(SO4)3':1}, pr:{Na2SO4:3,AlPO4:2}, obs:'White AlPO₄ precipitate forms.'},
 {rg:{Na3PO4:2,'Fe2(SO4)3':1}, pr:{Na2SO4:3,FePO4:2}, obs:'Pale yellow FePO₄ precipitate forms.'},
 {rg:{Na3PO4:2,'Mg(NO3)2':3}, pr:{NaNO3:6,'Mg3(PO4)2':1}, obs:'White Mg₃(PO₄)₂ precipitate forms.'},
 {rg:{Na3PO4:2,'Zn(NO3)2':3}, pr:{NaNO3:6,'Zn3(PO4)2':1}, obs:'White Zn₃(PO₄)₂ precipitate forms.'},
 {rg:{Na3PO4:2,'Fe(NO3)2':3}, pr:{NaNO3:6,'Fe3(PO4)2':1}, obs:'Fe₃(PO₄)₂ precipitate forms.'},
 {rg:{Na3PO4:1,'Fe(NO3)3':1}, pr:{NaNO3:3,FePO4:1}, obs:'Pale yellow FePO₄ precipitate forms.'},
 {rg:{Na3PO4:1,'Al(NO3)3':1}, pr:{NaNO3:3,AlPO4:1}, obs:'White AlPO₄ precipitate forms.'},
 {rg:{Na3PO4:2,'Ba(NO3)2':3}, pr:{NaNO3:6,'Ba3(PO4)2':1}, obs:'White Ba₃(PO₄)₂ precipitate forms.'},
 {rg:{Na3PO4:2,'Mn(NO3)2':3}, pr:{NaNO3:6,'Mn3(PO4)2':1}, obs:'Mn₃(PO₄)₂ precipitate forms.'},
 {rg:{'Al2(SO4)3':1,'Ba(NO3)2':3}, pr:{'Al(NO3)3':2,BaSO4:3}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{'Al2(SO4)3':1,K3PO4:2}, pr:{AlPO4:2,K2SO4:3}, obs:'White AlPO₄ precipitate forms.'},
 {rg:{'Fe2(SO4)3':1,'Ba(NO3)2':3}, pr:{'Fe(NO3)3':2,BaSO4:3}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{'Fe2(SO4)3':1,K3PO4:2}, pr:{FePO4:2,K2SO4:3}, obs:'Pale yellow FePO₄ precipitate forms.'},
 {rg:{'Mg(NO3)2':3,K3PO4:2}, pr:{'Mg3(PO4)2':1,KNO3:6}, obs:'White Mg₃(PO₄)₂ precipitate forms.'},
 {rg:{'Zn(NO3)2':3,K3PO4:2}, pr:{'Zn3(PO4)2':1,KNO3:6}, obs:'White Zn₃(PO₄)₂ precipitate forms.'},
 {rg:{'Fe(NO3)2':3,K3PO4:2}, pr:{'Fe3(PO4)2':1,KNO3:6}, obs:'Fe₃(PO₄)₂ precipitate forms.'},
 {rg:{'Fe(NO3)3':1,K3PO4:1}, pr:{FePO4:1,KNO3:3}, obs:'Pale yellow FePO₄ precipitate forms.'},
 {rg:{'Al(NO3)3':1,K3PO4:1}, pr:{AlPO4:1,KNO3:3}, obs:'White AlPO₄ precipitate forms.'},
 {rg:{'Ba(NO3)2':1,'(NH4)2SO4':1}, pr:{BaSO4:1,NH4NO3:2}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{'Ba(NO3)2':3,K3PO4:2}, pr:{'Ba3(PO4)2':1,KNO3:6}, obs:'White Ba₃(PO₄)₂ precipitate forms.'},
 {rg:{'Ba(NO3)2':1,K2SO3:1}, pr:{BaSO3:1,KNO3:2}, obs:'White BaSO₃ precipitate forms.'},
 {rg:{'Mn(NO3)2':3,K3PO4:2}, pr:{'Mn3(PO4)2':1,KNO3:6}, obs:'Mn₃(PO₄)₂ precipitate forms.'},

 /* ---------- 25. KIM LOẠI ĐẨY KIM LOẠI (MỞ RỘNG) ---------- */
 {rg:{Mg:3,AlCl3:2}, pr:{MgCl2:3,Al:2}},
 {rg:{Mg:1,ZnCl2:1}, pr:{MgCl2:1,Zn:1}},
 {rg:{Mg:1,FeCl2:1}, pr:{MgCl2:1,Fe:1}},
 {rg:{Mg:3,FeCl3:2}, pr:{MgCl2:3,Fe:2}},
 {rg:{Mg:1,AgNO3:2}, pr:{'Mg(NO3)2':1,Ag:2}},
 {rg:{Mg:1,'Cu(NO3)2':1}, pr:{'Mg(NO3)2':1,Cu:1}},
 {rg:{Mg:3,'Al2(SO4)3':1}, pr:{MgSO4:3,Al:2}},
 {rg:{Mg:3,'Fe2(SO4)3':1}, pr:{MgSO4:3,Fe:2}},
 {rg:{Mg:1,'Zn(NO3)2':1}, pr:{'Mg(NO3)2':1,Zn:1}},
 {rg:{Mg:1,'Fe(NO3)2':1}, pr:{'Mg(NO3)2':1,Fe:1}},
 {rg:{Mg:3,'Fe(NO3)3':2}, pr:{'Mg(NO3)2':3,Fe:2}},
 {rg:{Mg:3,'Al(NO3)3':2}, pr:{'Mg(NO3)2':3,Al:2}},
 {rg:{Al:2,ZnCl2:3}, pr:{AlCl3:2,Zn:3}},
 {rg:{Al:2,FeCl2:3}, pr:{AlCl3:2,Fe:3}},
 {rg:{Al:1,FeCl3:1}, pr:{AlCl3:1,Fe:1}},
 {rg:{Al:2,CuCl2:3}, pr:{AlCl3:2,Cu:3}},
 {rg:{Al:2,ZnSO4:3}, pr:{'Al2(SO4)3':1,Zn:3}},
 {rg:{Al:2,FeSO4:3}, pr:{'Al2(SO4)3':1,Fe:3}},
 {rg:{Al:1,AgNO3:3}, pr:{'Al(NO3)3':1,Ag:3}},
 {rg:{Al:2,'Cu(NO3)2':3}, pr:{'Al(NO3)3':2,Cu:3}},
 {rg:{Al:2,'Fe2(SO4)3':1}, pr:{'Al2(SO4)3':1,Fe:2}},
 {rg:{Al:2,'Zn(NO3)2':3}, pr:{'Al(NO3)3':2,Zn:3}},
 {rg:{Al:2,'Fe(NO3)2':3}, pr:{'Al(NO3)3':2,Fe:3}},
 {rg:{Al:1,'Fe(NO3)3':1}, pr:{'Al(NO3)3':1,Fe:1}},
 {rg:{Zn:1,FeCl2:1}, pr:{ZnCl2:1,Fe:1}},
 {rg:{Zn:3,FeCl3:2}, pr:{ZnCl2:3,Fe:2}},
 {rg:{Zn:1,AgNO3:2}, pr:{'Zn(NO3)2':1,Ag:2}},
 {rg:{Zn:1,'Cu(NO3)2':1}, pr:{'Zn(NO3)2':1,Cu:1}},
 {rg:{Zn:3,'Fe2(SO4)3':1}, pr:{ZnSO4:3,Fe:2}},
 {rg:{Zn:1,'Fe(NO3)2':1}, pr:{'Zn(NO3)2':1,Fe:1}},
 {rg:{Zn:3,'Fe(NO3)3':2}, pr:{'Zn(NO3)2':3,Fe:2}},
 {rg:{Fe:1,AgNO3:2}, pr:{'Fe(NO3)2':1,Ag:2}},
 {rg:{Fe:1,'Cu(NO3)2':1}, pr:{'Fe(NO3)2':1,Cu:1}},

 /* ---------- 26. OXIT AXIT + KIỀM, OXIT BAZƠ + OXIT AXIT (MỞ RỘNG) ---------- */
 {rg:{SO2:1,KOH:2}, pr:{K2SO3:1,H2O:1}},
 {rg:{P2O5:1,KOH:6}, pr:{K3PO4:2,H2O:3}},
 {rg:{SO2:1,'Ca(OH)2':1}, pr:{CaSO3:1,H2O:1}, obs:'White CaSO₃ precipitate forms.'},
 {rg:{P2O5:1,'Ca(OH)2':3}, pr:{'Ca3(PO4)2':1,H2O:3}, obs:'White Ca₃(PO₄)₂ precipitate forms.'},
 {rg:{SO2:1,CaO:1}, pr:{CaSO3:1}, obs:'White CaSO₃ precipitate forms.'},
 {rg:{SO2:1,Na2O:1}, pr:{Na2SO3:1}},
 {rg:{SO2:1,K2O:1}, pr:{K2SO3:1}},
 {rg:{P2O5:1,CaO:3}, pr:{'Ca3(PO4)2':1}, obs:'White Ca₃(PO₄)₂ precipitate forms.'},
 {rg:{P2O5:1,Na2O:3}, pr:{Na3PO4:2}},
 {rg:{P2O5:1,K2O:3}, pr:{K3PO4:2}},

 /* ---------- 27. NHIỆT PHÂN (MỞ RỘNG) ---------- */
 {rg:{MgCO3:1}, pr:{MgO:1,CO2:1}, heat:1, dry:1, obs:'White MgCO₃ powder decomposes into MgO; CO₂ gas escapes.'},
 {rg:{ZnCO3:1}, pr:{ZnO:1,CO2:1}, heat:1, dry:1, obs:'White ZnCO₃ powder decomposes into ZnO; CO₂ gas escapes.'},
 {rg:{Ag2CO3:1}, pr:{Ag2O:1,CO2:1}, heat:1, dry:1, obs:'Solid turns dark brown (Ag₂O); CO₂ gas escapes.'},

 /* ---------- 28. OXI HOÁ – KHỬ (mở rộng) ----------
    Thuốc tím oxi hoá HCl đặc ngay ở nhiệt độ thường — cách điều chế clo nhanh trong phòng thí nghiệm
    (cùng việc với MnO₂ + HCl đặc ở nhóm Halogen, nhưng không cần đun). */
 {rg:{KMnO4:2,HCl:16},        pr:{KCl:2,MnCl2:2,Cl2:5,H2O:8}, tag:{HCl:'đặc'}, obs:'Purple color fades away as pungent yellow-green chlorine gas escapes.'},
 /* ---------- 29. AXIT SUNFURIC ĐẶC ----------
    Chỉ chạy với phần axit ĐẶC trong cốc (lọ "H₂SO₄ đặc" ở ca tự do); rót vào nước là thành loãng.
    Kim loại (kể cả Cu đứng sau H) bị oxi hoá lên hoá trị cao, giải phóng SO₂ chứ không phải H₂ — phải ĐUN NÓNG.
    Al, Fe để nguội trong H₂SO₄ đặc thì thụ động: không có phương trình nguội nào cho chúng. */
 {rg:{Cu:1,H2SO4:2},          pr:{CuSO4:1,SO2:1,H2O:2}, heat:1, tag:{H2SO4:'đặc'}, obs:'Copper dissolves gradually, solution turns blue, pungent SO₂ gas escapes.'},
 {rg:{Fe:2,H2SO4:6},          pr:{'Fe2(SO4)3':1,SO2:3,H2O:6}, heat:1, tag:{H2SO4:'đặc'}, obs:'Iron dissolves in hot conc. acid, turning solution yellow-brown with SO₂ gas.'},
 {rg:{Al:2,H2SO4:6},          pr:{'Al2(SO4)3':1,SO2:3,H2O:6}, heat:1, tag:{H2SO4:'đặc'}},
 {rg:{Zn:1,H2SO4:2},          pr:{ZnSO4:1,SO2:1,H2O:2}, heat:1, tag:{H2SO4:'đặc'}},
 {rg:{Mg:1,H2SO4:2},          pr:{MgSO4:1,SO2:1,H2O:2}, heat:1, tag:{H2SO4:'đặc'}},
 {rg:{C:1,H2SO4:2},           pr:{CO2:1,SO2:2,H2O:2}, heat:1, tag:{H2SO4:'đặc'}, obs:'Carbon is oxidized; both CO₂ and SO₂ gases escape.'},
 {rg:{S:1,H2SO4:2},           pr:{SO2:3,H2O:2}, heat:1, tag:{H2SO4:'đặc'}},

 /* ---------- 30. AXIT NITRIC — LOÃNG VÀ ĐẶC ----------
    HNO₃ không giải phóng H₂ với kim loại nào. Loãng → NO (không màu, gặp không khí hoá nâu), đặc → NO₂ nâu đỏ.
    Al, Fe thụ động trong HNO₃ đặc nguội: chỉ có phương trình đặc NÓNG cho chúng. */
 {rg:{Cu:3,HNO3:8},           pr:{'Cu(NO3)2':3,NO:2,H2O:4}, tag:{HNO3:'loãng'}, obs:'Copper dissolves, solution turns blue; colorless NO gas turns brown at the tube mouth.'},
 {rg:{Ag:3,HNO3:4},           pr:{AgNO3:3,NO:1,H2O:2}, tag:{HNO3:'loãng'}},
 {rg:{Fe:1,HNO3:4},           pr:{'Fe(NO3)3':1,NO:1,H2O:2}, tag:{HNO3:'loãng'}},
 {rg:{Al:1,HNO3:4},           pr:{'Al(NO3)3':1,NO:1,H2O:2}, tag:{HNO3:'loãng'}},
 {rg:{Zn:3,HNO3:8},           pr:{'Zn(NO3)2':3,NO:2,H2O:4}, tag:{HNO3:'loãng'}},
 {rg:{Mg:3,HNO3:8},           pr:{'Mg(NO3)2':3,NO:2,H2O:4}, tag:{HNO3:'loãng'}},
 {rg:{'Fe(OH)2':3,HNO3:10},   pr:{'Fe(NO3)3':3,NO:1,H2O:8}, tag:{HNO3:'loãng'}},
 {rg:{Fe3O4:3,HNO3:28},       pr:{'Fe(NO3)3':9,NO:1,H2O:14}, tag:{HNO3:'loãng'}},
 {rg:{Cu:1,HNO3:4},           pr:{'Cu(NO3)2':1,NO2:2,H2O:2}, tag:{HNO3:'đặc'}, obs:'Copper dissolves rapidly, solution turns blue, reddish-brown NO₂ fumes rise.'},
 {rg:{Ag:1,HNO3:2},           pr:{AgNO3:1,NO2:1,H2O:1}, tag:{HNO3:'đặc'}},
 {rg:{Zn:1,HNO3:4},           pr:{'Zn(NO3)2':1,NO2:2,H2O:2}, tag:{HNO3:'đặc'}},
 {rg:{Mg:1,HNO3:4},           pr:{'Mg(NO3)2':1,NO2:2,H2O:2}, tag:{HNO3:'đặc'}},
 {rg:{Fe:1,HNO3:6},           pr:{'Fe(NO3)3':1,NO2:3,H2O:3}, heat:1, tag:{HNO3:'đặc'}},
 {rg:{Al:1,HNO3:6},           pr:{'Al(NO3)3':1,NO2:3,H2O:3}, heat:1, tag:{HNO3:'đặc'}},
 {rg:{C:1,HNO3:4},            pr:{CO2:1,NO2:4,H2O:2}, heat:1, tag:{HNO3:'đặc'}},
 {rg:{S:1,HNO3:6},            pr:{H2SO4:1,NO2:6,H2O:2}, heat:1, tag:{HNO3:'đặc'}},
 {rg:{NO:2,O2:1},             pr:{NO2:2}, obs:'Colorless NO gas meets oxygen and immediately turns into reddish-brown NO₂.'},

 /* ---------- 31. OXI HOÁ – KHỬ KHÁC (có điều kiện) ---------- */
 // điều chế oxi: KClO₃ cần đun VÀ xúc tác MnO₂ (MnO₂ phải có trong cốc, không bị tiêu hao)
 {rg:{KClO3:2},               pr:{KCl:2,O2:3}, heat:1, dry:1, cat:['MnO2'], obs:'A glowing splint bursts into flame — oxygen gas is released.'},
 {rg:{KClO3:1,HCl:6},         pr:{KCl:1,Cl2:3,H2O:3}, tag:{HCl:'đặc'}},
 // clo với kiềm, vôi tôi, muối sắt(II). Cl₂ + H₂O ⇌ HCl + HClO cố ý KHÔNG có: game không chạy được phản ứng
 // thuận nghịch dừng giữa chừng, mà cho chạy hết thì clo rót vào nước biến mất (hỏng đơn HCl từ H₂ + Cl₂ ngày 25)
 {rg:{Cl2:1,NaOH:2},          pr:{NaCl:1,NaClO:1,H2O:1}, obs:'Forms bleach (NaClO) with bleaching properties.'},
 {rg:{Cl2:1,'Ca(OH)2':1},     pr:{CaOCl2:1,H2O:1}, obs:'Forms bleaching powder — a disinfectant and whitener.'},
 {rg:{FeCl2:2,Cl2:1},         pr:{FeCl3:2}, obs:'Pale green solution turns yellow-brown (Fe²⁺ → Fe³⁺).'},
 // sắt(III) ↔ sắt(II) (Fe, Cu + FeCl₃ đã có ở nhóm kim loại + muối)
 {rg:{Fe:1,'Fe2(SO4)3':1},    pr:{FeSO4:3}},
 {rg:{Cu:1,'Fe2(SO4)3':1},    pr:{CuSO4:1,FeSO4:2}},
 {rg:{'Fe(OH)2':4,O2:1,H2O:2}, pr:{'Fe(OH)3':4}, obs:'Greenish-white precipitate turns reddish-brown on exposure to oxygen.'},
 // sắt + lưu huỳnh, nhiệt nhôm, nhôm lưỡng tính
 {rg:{Fe:1,S:1},              pr:{FeS:1}, heat:1, dry:1, exo:1, obs:'Mixture of iron and sulfur glows red-hot, forming black solid FeS.'},
 {rg:{Al:2,Fe2O3:1},          pr:{Al2O3:1,Fe:2}, heat:1, dry:1, exo:1, obs:'The thermite reaction gives off intense heat, melting iron right out.'},
 {rg:{Al:2,CuO:3},            pr:{Al2O3:1,Cu:3}, heat:1, dry:1, exo:1},
 {rg:{Al:2,NaOH:2,H2O:2},     pr:{NaAlO2:2,H2:3}, obs:'Aluminum dissolves in alkali, bubbling H₂ gas — a classic test for aluminum.'},
 {rg:{Al2O3:1,NaOH:2},        pr:{NaAlO2:2,H2O:1}},
 {rg:{'Al(OH)3':1,NaOH:1},    pr:{NaAlO2:1,H2O:2}, obs:'Gelatinous white Al(OH)₃ precipitate dissolves in excess alkali.'},
 // cacbon monooxit: điều chế và khử oxit (lò cao). C + H₂O → CO + H₂ (khí than ướt) cố ý KHÔNG có: cần ~1000 °C, đèn
 // cồn không làm được — để thì cốc nào có than và nước đem đun cũng sinh CO
 {rg:{C:1,CO2:1},             pr:{CO:2}, heat:1, dry:1},
 {rg:{CuO:1,CO:1},            pr:{Cu:1,CO2:1}, heat:1, dry:1},
 {rg:{Fe2O3:1,CO:3},          pr:{Fe:2,CO2:3}, heat:1, dry:1, obs:'Just like a blast furnace: CO reduces iron oxide to metallic iron.'},
 {rg:{Fe3O4:1,CO:4},          pr:{Fe:3,CO2:4}, heat:1, dry:1},
 {rg:{ZnO:1,CO:1},            pr:{Zn:1,CO2:1}, heat:1, dry:1},
 {rg:{CO:2,O2:1},             pr:{CO2:2}, heat:1, obs:'CO gas burns with a pale blue flame.'},
 {rg:{NH3:2,CuO:3},           pr:{Cu:3,N2:1,H2O:3}, heat:1, dry:1, obs:'Black CuO powder turns reddish — NH₃ reduces copper oxide.'},

 /* ---------- BROM VÀ BARI HIĐROXIT (ngày 12 chế độ khó: điều chế dung dịch HBr tinh khiết; ngày 23: bazơ của bari) ----------
    Ba(OH)₂ vừa đủ thì gốc sunfat kết tủa TRƯỚC (cờ last trên hai phản ứng trung hoà của Ba(OH)₂), nên trong cốc chỉ
    còn HBr; thừa Ba(OH)₂ mới trung hoà tới HBr. Đổ ngược thứ tự thì BaBr₂ + H₂SO₄ kéo về đúng kết quả cuối. */
 {rg:{Br2:1,SO2:1,H2O:2},     pr:{HBr:2,H2SO4:1}, obs:'Yellow-brown bromine water fades to colorless — SO₂ reduces Br₂ to HBr.'},
 {rg:{H2SO4:1,'Ba(OH)2':1},   pr:{BaSO4:1,H2O:2}, obs:'White BaSO₄ precipitate forms; the filtrate is pure water.'},
 {rg:{HBr:2,'Ba(OH)2':1},     pr:{BaBr2:1,H2O:2}, last:1},
 {rg:{BaBr2:1,H2SO4:1},       pr:{BaSO4:1,HBr:2}, obs:'White BaSO₄ precipitate forms.'},
 {rg:{HCl:2,'Ba(OH)2':1},     pr:{BaCl2:1,H2O:2}, last:1},
 {rg:{'Ba(OH)2':1,CO2:1},     pr:{BaCO3:1,H2O:1}, obs:'Ba(OH)₂ solution turns milky white — just like limewater with CO₂.'},
 {rg:{MgCl2:1,'Ba(OH)2':1},   pr:{'Mg(OH)2':1,BaCl2:1}, obs:'White Mg(OH)₂ precipitate forms.'},
 {rg:{MgSO4:1,'Ba(OH)2':1},   pr:{BaSO4:1,'Mg(OH)2':1}, obs:'Two white precipitates form at once: BaSO₄ and Mg(OH)₂.'},

 /* ---------- SẮT(II) OXIT FeO (thêm sau — luôn thêm vào CUỐI mảng) ----------
    Fe(OH)₂ đun nóng thành FeO đen (như các bazơ không tan khác, kể cả còn trong nước); FeO tan trong axit,
    bị H₂ / CO khử khi nung khô. */
 {rg:{'Fe(OH)2':1},           pr:{FeO:1,H2O:1},  heat:1, obs:'Greenish-white Fe(OH)₂ decomposes on heating into black FeO.'},
 {rg:{FeO:1,HCl:2},           pr:{FeCl2:1,H2O:1}, obs:'Black FeO powder dissolves gradually, giving pale green FeCl₂ solution.'},
 {rg:{FeO:1,H2SO4:1},         pr:{FeSO4:1,H2O:1}, tag:{H2SO4:'loãng'}},
 {rg:{FeO:1,H2:1},            pr:{Fe:1,H2O:1},   heat:1, dry:1},
 {rg:{FeO:1,CO:1},            pr:{Fe:1,CO2:1},   heat:1, dry:1}
];

/* Mốc chia nhóm cho Sổ tay ở màn hình chính. i = số thứ tự phản ứng đầu tiên của nhóm.
   Thêm/bớt phản ứng ở trên thì phải chỉnh lại các số này. */
const RX_GROUPS = [
 {i:0,   t:'Acid + soluble base (neutralization)'},
 {i:9,   t:'Acid + insoluble base'},
 {i:21,  t:'Metal + acid → salt + H₂'},
 {i:33,  t:'Alkali metal + water'},
 {i:35,  t:'Combustion in oxygen'},
 {i:47,  t:'Metal displacement from salt solutions'},
 {i:60,  t:'Basic oxide + acid'},
 {i:77,  t:'Soluble basic oxide + water → alkali'},
 {i:80,  t:'Acidic oxide + water → acid'},
 {i:81,  t:'Acidic oxide + alkali'},
 {i:88,  t:'Basic oxide + acidic oxide → salt'},
 {i:91,  t:'Salt + acid'},
 {i:105, t:'Salt + base → precipitate'},
 {i:123, t:'Salt + salt'},
 {i:136, t:'Thermal decomposition'},
 {i:144, t:'Metal oxide reduction (H₂ or C)'},
 {i:152, t:'Halogens'},
 {i:160, t:'Nitrogen'},
 {i:162, t:'Sugar + conc. sulfuric acid'},
 {i:163, t:'Electrolysis'},
 {i:167, t:'Limewater Ca(OH)₂ + acid, salt'},
 {i:183, t:'Acid + basic oxide, base, salt (extended)'},
 {i:263, t:'Alkali + salt (extended)'},
 {i:308, t:'Salt + salt (extended)'},
 {i:416, t:'Metal displacement (extended)'},
 {i:449, t:'Acidic oxide + alkali, basic oxide + acidic oxide (extended)'},
 {i:459, t:'Thermal decomposition (extended)'},
 {i:462, t:'Redox reactions (extended)'},
 {i:463, t:'Conc. sulfuric acid'},
 {i:470, t:'Dilute and conc. nitric acid'},
 {i:487, t:'Other redox reactions (conditional)'},
 {i:508, t:'Bromine and barium hydroxide'},
 {i:516, t:'Iron(II) oxide FeO'}
];

/* =====================================================================
   THUỐC THỬ NHẬN BIẾT — minigame xác định chất (MG.identify, che-do.js).
   Nhỏ một MẪU (lọ mất nhãn) vào thuốc thử thì thấy gì:
     tip   một dòng mẹo, giáo sư nói khi bấm nút Gợi ý (idHint, che-do.js)
     on    {mẫu: hiện tượng}; mẫu không có ở đây = không hiện tượng (NO_TEST)
   Một hiện tượng:
     t     chữ ngắn trò chọn để tự điền vào ô của sổ ghi chép — hai mẫu khác nhau mà cùng t thì người chơi coi như giống nhau
     d     câu mô tả đầy đủ (trước hiện dưới bảng khi sổ tự ghi; giờ sổ do trò tự điền nên chưa dùng tới)
     fx    hình trong cốc: {ppt:'màu kết tủa'} (faint:1 = chỉ hơi vẩn đục) · {gas:1} sủi bọt ·
           {spot:'màu'} vết trên giấy quỳ · {} không đổi. col = tên màu, cho dòng chữ "kết tủa trắng" hiện trên trạm
           Lọ khí (ngày 10): {fire:'flare' | 'bright' | 'out' | 'pop'} que đóm bùng cháy / cháy sáng hơn / tắt /
           khí cháy lửa xanh nổ "bụp" · {bub:1} khí sục qua cốc. seen = dòng chữ thoáng hiện trên trạm (thay câu tự ghép)
   Thuốc thử không phải dung dịch thì ghi thêm: name (tên trên trạm), th (tên cột trong sổ), kind:'splint' (que đóm,
   lit:'ember' còn tàn đỏ / 'flame' đang cháy). Không ghi kind là cốc dung dịch.
   'quy' là giấy quỳ tím: có sẵn ở mọi màn nhận biết dung dịch (không nằm trong day.reagents), nên mẫu dung dịch nào
   cũng phải có dòng 'quy'. Màn lọ khí (day.gas) không có giấy quỳ — chỉ những trạm ghi trong day.reagents.
   ===================================================================== */
const NO_TEST = {t:'—', d:'No visible change.', fx:{}};
const TESTS = {
 quy:   {name:'Litmus paper', th:'Litmus', kind:'paper', tip:'Litmus paper: acid → RED, base → BLUE, neutral → stays PURPLE', on:{
   HCl:      {t:'red',    d:'Litmus turns RED → sample is an acid.',        fx:{spot:'#d9634f', col:'red'}},
   H2SO4:    {t:'red',    d:'Litmus turns RED → sample is an acid.',        fx:{spot:'#d9634f', col:'red'}},
   NaOH:     {t:'blue',   d:'Litmus turns BLUE → sample is a base.',        fx:{spot:'#4f78c9', col:'blue'}},
   'Ca(OH)2':{t:'blue',   d:'Litmus turns BLUE → sample is a base.',        fx:{spot:'#4f78c9', col:'blue'}},
   NaCl:     {t:'purple', d:'Litmus stays PURPLE → sample is neutral.',     fx:{spot:'#9b7bb8', col:'purple'}},
   Na2SO4:   {t:'purple', d:'Litmus stays PURPLE → sample is neutral.',     fx:{spot:'#9b7bb8', col:'purple'}},
   H2O:      {t:'purple', d:'Litmus stays PURPLE → sample is neutral.',     fx:{spot:'#9b7bb8', col:'purple'}}}},
 BaCl2: {tip:'BaCl₂: white precipitate with sulfate ions (=SO₄)', on:{
   H2SO4:    {t:'↓ white', d:'White BaSO₄ precipitate → sample contains sulfate (=SO₄).', fx:{ppt:'#ffffff', col:'white'}},
   Na2SO4:   {t:'↓ white', d:'White BaSO₄ precipitate → sample contains sulfate (=SO₄).', fx:{ppt:'#ffffff', col:'white'}}}},
 AgNO3: {tip:'AgNO₃: white precipitate with chloride ions (−Cl)', on:{
   HCl:      {t:'↓ white',      d:'White AgCl precipitate → sample contains chloride (−Cl).', fx:{ppt:'#ffffff', col:'white'}},
   NaCl:     {t:'↓ white',      d:'White AgCl precipitate → sample contains chloride (−Cl).', fx:{ppt:'#ffffff', col:'white'}},
   NaOH:     {t:'↓ dark brown', d:'Dark brown Ag₂O precipitate → sample is a soluble base (alkali).', fx:{ppt:'#4a3a2a', col:'dark brown'}},
   'Ca(OH)2':{t:'↓ dark brown', d:'Dark brown Ag₂O precipitate → sample is a soluble base (alkali).', fx:{ppt:'#4a3a2a', col:'dark brown'}},
   // Ag₂SO₄ ít tan: dung dịch loãng chỉ hơi đục — đúng thực tế, và là lý do nên thử =SO₄ bằng BaCl₂ trước
   H2SO4:    {t:'slightly cloudy', d:'Only slightly cloudy — Ag₂SO₄ is sparingly soluble, easy to confuse with AgCl. Test =SO₄ with BaCl₂ to be sure!', fx:{ppt:'#ffffff', col:'white', faint:1}},
   Na2SO4:   {t:'slightly cloudy', d:'Only slightly cloudy — Ag₂SO₄ is sparingly soluble, easy to confuse with AgCl. Test =SO₄ with BaCl₂ to be sure!', fx:{ppt:'#ffffff', col:'white', faint:1}}}},
 Na2CO3:{tip:'Na₂CO₃: fizzes CO₂ gas with acids', on:{
   HCl:      {t:'fizzes',  d:'CO₂ gas bubbles out → sample is an acid.',      fx:{gas:1}},
   H2SO4:    {t:'fizzes',  d:'CO₂ gas bubbles out → sample is an acid.',      fx:{gas:1}},
   'Ca(OH)2':{t:'↓ white', d:'White CaCO₃ precipitate → sample contains calcium (Ca).', fx:{ppt:'#ffffff', col:'white'}}}},
 // ---- nhận biết KHÍ (ngày 10): mẫu là lọ khí; "nhỏ thử" là đưa miệng lọ lại gần que đóm, hay dẫn khí vào nước vôi ----
 domTan: {name:'Glowing splint', th:'Glowing', kind:'splint', lit:'ember', tip:'Glowing splint: relights with a burst of flame in OXYGEN', on:{
   O2:  {t:'relights', d:'The glowing splint bursts into flame → oxygen gas (supports combustion).', fx:{fire:'flare', seen:'splint relights'}},
   H2:  {t:'goes out', d:'The glowing splint goes out — no oxygen inside to support combustion.',     fx:{fire:'out', seen:'ember goes out'}},
   CO2: {t:'goes out', d:'The glowing splint goes out — this gas does not support combustion.',     fx:{fire:'out', seen:'ember goes out'}},
   SO2: {t:'goes out', d:'The glowing splint goes out — this gas does not support combustion.',     fx:{fire:'out', seen:'ember goes out'}}}},
 domChay:{name:'Burning splint', th:'Burning', kind:'splint', lit:'flame', tip:'Burning splint: HYDROGEN burns with a pale blue flame and a soft "pop"', on:{
   H2:  {t:'blue flame, pop', d:'Gas at the jar mouth burns with a pale blue flame and a soft "pop" → hydrogen gas (flammable).', fx:{fire:'pop', seen:'pale blue flame, soft "pop"'}},
   O2:  {t:'burns brighter',  d:'The splint burns much more brightly → oxygen gas (supports combustion).', fx:{fire:'bright', seen:'splint burns brighter'}},
   CO2: {t:'goes out',        d:'The splint goes out immediately — this gas neither burns nor supports combustion.', fx:{fire:'out', seen:'splint goes out'}},
   SO2: {t:'goes out',        d:'The splint goes out immediately — this gas neither burns nor supports combustion.', fx:{fire:'out', seen:'splint goes out'}}}},
 'Ca(OH)2':{name:'Limewater', th:'Limewater', tip:'Limewater: CO₂ (and SO₂) turns limewater milky', on:{
   CO2: {t:'turns milky', d:'Limewater turns milky (insoluble CaCO₃) → carbon dioxide CO₂.', fx:{bub:1, ppt:'#ffffff', col:'white', seen:'limewater turns milky'}},
   SO2: {t:'turns milky', d:'Limewater turns milky (insoluble CaSO₃) → sulfur dioxide SO₂ — opening the lid releases a pungent smell.', fx:{bub:1, ppt:'#ffffff', col:'white', seen:'limewater turns milky'}},
   H2:  {t:'stays clear', d:'Gas bubbles through, and limewater stays crystal clear.', fx:{bub:1, seen:'limewater stays clear'}},
   O2:  {t:'stays clear', d:'Gas bubbles through, and limewater stays crystal clear.', fx:{bub:1, seen:'limewater stays clear'}}}}
};
const testOf = (r, f) => TESTS[r].on[f] || NO_TEST;
// các trạm thử của một màn nhận biết: giấy quỳ (trừ màn lọ khí) rồi tới day.reagents — dùng chung cho minigame và tự kiểm tra
const idStations = day => (day.gas ? [] : ['quy']).concat(day.reagents);
