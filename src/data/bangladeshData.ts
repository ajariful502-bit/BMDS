export interface UpazilaInfo {
  en: string;
  bn: string;
}

export interface DistrictInfo {
  en: string;
  bn: string;
  upazilas: UpazilaInfo[];
}

export interface DivisionInfo {
  en: string;
  bn: string;
  districts: DistrictInfo[];
}

export const bangladeshData: DivisionInfo[] = [
  {
    en: "Dhaka",
    bn: "ঢাকা",
    districts: [
      {
        en: "Dhaka",
        bn: "ঢাকা",
        upazilas: [
          { en: "Savar", bn: "সাভার" },
          { en: "Mirpur", bn: "মিরপুর" },
          { en: "Uttara", bn: "উত্তরা" },
          { en: "Dhamrai", bn: "ধামরাই" },
          { en: "Keraniganj", bn: "কেরানীগঞ্জ" },
          { en: "Nawabganj", bn: "নবাবগঞ্জ" },
          { en: "Dohar", bn: "দোহার" },
          { en: "Dhanmondi", bn: "ধানমন্ডি" },
          { en: "Gulshan", bn: "গুলশান" },
          { en: "Badda", bn: "বাড্ডা" },
          { en: "Motijheel", bn: "মতিঝিল" }
        ]
      },
      {
        en: "Gazipur",
        bn: "গাজীপুর",
        upazilas: [
          { en: "Gazipur Sadar", bn: "গাজীপুর সদর" },
          { en: "Kaliakair", bn: "কালিয়াকৈর" },
          { en: "Sreepur", bn: "শ্রীপুর" },
          { en: "Kapasia", bn: "কাপাসিয়া" },
          { en: "Kaliganj", bn: "কালীগঞ্জ" }
        ]
      },
      {
        en: "Narayanganj",
        bn: "নারায়ণগঞ্জ",
        upazilas: [
          { en: "Narayanganj Sadar", bn: "নারায়ণগঞ্জ সদর" },
          { en: "Rupganj", bn: "রূপগঞ্জ" },
          { en: "Araihazar", bn: "আড়াইহাজার" },
          { en: "Sonargaon", bn: "সোনারগাঁও" },
          { en: "Bandar", bn: "বন্দর" }
        ]
      },
      {
        en: "Narsingdi",
        bn: "নরসিংদী",
        upazilas: [
          { en: "Narsingdi Sadar", bn: "নরসিংদী সদর" },
          { en: "Shivpur", bn: "শিবপুর" },
          { en: "Raipura", bn: "রায়পুরা" },
          { en: "Monohardi", bn: "মনোহরদী" },
          { en: "Palash", bn: "পলাশ" },
          { en: "Belabo", bn: "বেলাবো" }
        ]
      },
      {
        en: "Manikganj",
        bn: "মানিকগঞ্জ",
        upazilas: [
          { en: "Manikganj Sadar", bn: "মানিকগঞ্জ সদর" },
          { en: "Shibalaya", bn: "শিবালয়" },
          { en: "Singair", bn: "সিঙ্গাইর" },
          { en: "Harirampur", bn: "হরিরামপুর" },
          { en: "Ghior", bn: "ঘিওর" },
          { en: "Saturia", bn: "সাটুরিয়া" }
        ]
      },
      {
        en: "Munshiganj",
        bn: "মুন্সীগঞ্জ",
        upazilas: [
          { en: "Munshiganj Sadar", bn: "মুন্সীগঞ্জ সদর" },
          { en: "Sreenagar", bn: "শ্রীনগর" },
          { en: "Sirajdikhan", bn: "সিরাজদিখান" },
          { en: "Lauhajang", bn: "লৌহজং" },
          { en: "Tongibari", bn: "টংগিবাড়ী" },
          { en: "Gajaria", bn: "গজারিয়া" }
        ]
      },
      {
        en: "Faridpur",
        bn: "ফরিদপুর",
        upazilas: [
          { en: "Faridpur Sadar", bn: "ফরিদপুর সদর" },
          { en: "Madhukhali", bn: "মধুখালী" },
          { en: "Boalmari", bn: "বোয়ালমারী" },
          { en: "Alfadanga", bn: "আলফাডাঙ্গা" },
          { en: "Bhanga", bn: "ভাঙ্গা" },
          { en: "Sadarpur", bn: "সদরপুর" }
        ]
      },
      {
        en: "Gopalganj",
        bn: "গোপালগঞ্জ",
        upazilas: [
          { en: "Gopalganj Sadar", bn: "গোপালগঞ্জ সদর" },
          { en: "Tungipara", bn: "টুঙ্গিপাড়া" },
          { en: "Kotalipara", bn: "কোটালীপাড়া" },
          { en: "Kashiani", bn: "কাশিয়ানী" },
          { en: "Muksudpur", bn: "মুকসুদপুর" }
        ]
      },
      {
        en: "Madaripur",
        bn: "মাদারীপুর",
        upazilas: [
          { en: "Madaripur Sadar", bn: "মাদারীপুর সদর" },
          { en: "Sibchar", bn: "শিবচর" },
          { en: "Kalkini", bn: "কালকিনি" },
          { en: "Rajoir", bn: "রাজৈর" }
        ]
      },
      {
        en: "Shariatpur",
        bn: "শরীয়তপুর",
        upazilas: [
          { en: "Shariatpur Sadar", bn: "শরীয়তপুর সদর" },
          { en: "Damudya", bn: "ডামুড্যা" },
          { en: "Naria", bn: "নড়িয়া" },
          { en: "Zajira", bn: "জাজিরা" },
          { en: "Gosairhat", bn: "গোসাইরহাট" }
        ]
      },
      {
        en: "Rajbari",
        bn: "রাজবাড়ী",
        upazilas: [
          { en: "Rajbari Sadar", bn: "রাজবাড়ী সদর" },
          { en: "Goalanda", bn: "গোয়ালন্দ" },
          { en: "Pangsha", bn: "পাংশা" },
          { en: "Baliakandi", bn: "বালিয়াকান্দি" }
        ]
      },
      {
        en: "Tangail",
        bn: "টাঙ্গাইল",
        upazilas: [
          { en: "Tangail Sadar", bn: "টাঙ্গাইল সদর" },
          { en: "Mirzapur", bn: "মির্জাপুর" },
          { en: "Kalihati", bn: "কালিহাতী" },
          { en: "Ghatail", bn: "ঘাটাইল" },
          { en: "Madhupur", bn: "মধুপুর" },
          { en: "Sakhipur", bn: "সখিপুর" }
        ]
      },
      {
        en: "Kishoreganj",
        bn: "কিশোরগঞ্জ",
        upazilas: [
          { en: "Kishoreganj Sadar", bn: "কিশোরগঞ্জ সদর" },
          { en: "Bhairab", bn: "ভৈরব" },
          { en: "Bajitpur", bn: "বাজিতপুর" },
          { en: "Karimganj", bn: "করিমগঞ্জ" },
          { en: "Tarail", bn: "তাড়াইলা" }
        ]
      }
    ]
  },
  {
    en: "Chattogram",
    bn: "চট্টগ্রাম",
    districts: [
      {
        en: "Chattogram",
        bn: "চট্টগ্রাম",
        upazilas: [
          { en: "Double Mooring", bn: "ডবলমুরিং" },
          { en: "Panchlaish", bn: "পাঁচলাইশ" },
          { en: "Hathazari", bn: "হাটহাজারী" },
          { en: "Patiya", bn: "পটিয়া" },
          { en: "Rauzan", bn: "রাউজান" },
          { en: "Sitakunda", bn: "সীতাকুণ্ড" },
          { en: "Mirasarai", bn: "মিরসরাই" }
        ]
      },
      {
        en: "Cox's Bazar",
        bn: "কক্সবাজার",
        upazilas: [
          { en: "Cox's Bazar Sadar", bn: "কক্সবাজার সদর" },
          { en: "Ukhia", bn: "উখিয়া" },
          { en: "Teknaf", bn: "টেকনাফ" },
          { en: "Chakaria", bn: "চকরিয়া" },
          { en: "Ramu", bn: "রামু" },
          { en: "Maheshkhali", bn: "মহেষখালী" }
        ]
      },
      {
        en: "Noakhali",
        bn: "নোয়াখালী",
        upazilas: [
          { en: "Noakhali Sadar", bn: "নোয়াখালী সদর" },
          { en: "Begumganj", bn: "বেগমগঞ্জ" },
          { en: "Chatkhil", bn: "চাটখিল" },
          { en: "Sonaimuri", bn: "সোনাইমুড়ী" },
          { en: "Hatiya", bn: "হাতিয়া" }
        ]
      },
      {
        en: "Feni",
        bn: "ফেনী",
        upazilas: [
          { en: "Feni Sadar", bn: "ফেনী সদর" },
          { en: "Daganbhuiyan", bn: "দাগনভূঞা" },
          { en: "Chhagalnaiya", bn: "ছাগলনাইয়া" },
          { en: "Sonagazi", bn: "সোনাগাজী" }
        ]
      },
      {
        en: "Lakshmipur",
        bn: "লক্ষ্মীপুর",
        upazilas: [
          { en: "Lakshmipur Sadar", bn: "লক্ষ্মীপুর সদর" },
          { en: "Raipur", bn: "রায়পুর" },
          { en: "Ramganj", bn: "রামগঞ্জ" },
          { en: "Ramgati", bn: " রামগতি" }
        ]
      },
      {
        en: "Cumilla",
        bn: "কুমিল্লা",
        upazilas: [
          { en: "Cumilla Sadar", bn: "কুমিল্লা সদর" },
          { en: "Barura", bn: "বরুড়া" },
          { en: "Chandina", bn: "চান্দিনা" },
          { en: "Chauddagram", bn: "চৌদ্দগ্রাম" },
          { en: "Laksam", bn: "লাকসাম" },
          { en: "Debidwar", bn: "দেবিদ্বার" }
        ]
      },
      {
        en: "Chandpur",
        bn: "চাঁদপুর",
        upazilas: [
          { en: "Chandpur Sadar", bn: "চাঁদপুর সদর" },
          { en: "Faridganj", bn: "ফরিদগঞ্জ" },
          { en: "Hajiganj", bn: "হাজীগঞ্জ" },
          { en: "Shahrasti", bn: "শাহরাস্তি" },
          { en: "Kachua", bn: "কচুয়া" }
        ]
      },
      {
        en: "Brahmanbaria",
        bn: "ব্রাহ্মণবাড়িয়া",
        upazilas: [
          { en: "Brahmanbaria Sadar", bn: "ব্রাহ্মণবাড়িয়া সদর" },
          { en: "Ashuganj", bn: "আশুগঞ্জ" },
          { en: "Sarail", bn: "সরাইল" },
          { en: "Nabinagar", bn: "নবীনগর" },
          { en: "Kasba", bn: "কসবা" }
        ]
      },
      {
        en: "Bandarban",
        bn: "বান্দরবান",
        upazilas: [
          { en: "Bandarban Sadar", bn: "বান্দরবান সদর" },
          { en: "Ruma", bn: "রুমা" },
          { en: "Thanchi", bn: "থানচি" },
          { en: "Lama", bn: "লামা" }
        ]
      },
      {
        en: "Rangamati",
        bn: "রাঙ্গামাটি",
        upazilas: [
          { en: "Rangamati Sadar", bn: "রাঙ্গামাটি সদর" },
          { en: "Kাপ্তাই", bn: "কাপ্তাই" },
          { en: "কাউখালী", bn: "কাউখালী" },
          { en: "বাঘাইছড়ি", bn: "বাঘাইছড়ি" }
        ]
      },
      {
        en: "Khagrachhari",
        bn: "খাগড়াছড়ি",
        upazilas: [
          { en: "Khagrachhari Sadar", bn: "খাগড়াছড়ি সদর" },
          { en: "Dighinala", bn: "দীঘিনালা" },
          { en: "Panchhari", bn: "পানছড়ি" },
          { en: "Matiranga", bn: "মাটিরাঙ্গা" }
        ]
      }
    ]
  },
  {
    en: "Rajshahi",
    bn: "রাজশাহী",
    districts: [
      {
        en: "Rajshahi",
        bn: "রাজশাহী",
        upazilas: [
          { en: "Paba", bn: "পবা" },
          { en: "Boalia", bn: "বোয়ালিয়া" },
          { en: "Puthia", bn: "পুঠিয়া" },
          { en: "Durgapur", bn: "দুর্গাপুর" },
          { en: "Bagha", bn: "বাঘা" }
        ]
      },
      {
        en: "Bogura",
        bn: "বগুড়া",
        upazilas: [
          { en: "Bogura Sadar", bn: "বগুড়া সদর" },
          { en: "Sherpur", bn: "শেরপুর" },
          { en: "Shibganj", bn: "শিবগঞ্জ" },
          { en: "Sariakandi", bn: "সারিয়াকান্দি" },
          { en: "Gabtali", bn: "গাবতলী" }
        ]
      },
      {
        en: "Pabna",
        bn: "পাবনা",
        upazilas: [
          { en: "Pabna Sadar", bn: "পাবনা সদর" },
          { en: "Ishwardi", bn: "ঈশ্বরদী" },
          { en: "Chatmohar", bn: "চাটমোহর" },
          { en: "Santhia", bn: "সাঁথিয়া" },
          { en: "Bera", bn: "বেড়া" }
        ]
      },
      {
        en: "Sirajganj",
        bn: "সিরাজগঞ্জ",
        upazilas: [
          { en: "Sirajganj Sadar", bn: "সিরাজগঞ্জ সদর" },
          { en: "Shahjadpur", bn: "শাহজাদপুর" },
          { en: "Ullapara", bn: "উল্লাপাড়া" },
          { en: "Belkuchi", bn: "বেলকুচি" }
        ]
      },
      {
        en: "Naogaon",
        bn: "নওগাঁ",
        upazilas: [
          { en: "Naogaon Sadar", bn: "নওগাঁ সদর" },
          { en: "Niamatpur", bn: "নিয়ামতপুর" },
          { en: "Sapahar", bn: "সাপাহার" },
          { en: "Patnitala", bn: "পত্নীতলা" }
        ]
      },
      {
        en: "Natore",
        bn: "নাটোর",
        upazilas: [
          { en: "Natore Sadar", bn: "নাটোর সদর" },
          { en: "Singra", bn: "সিংড়া" },
          { en: "Baraigram", bn: "বড়াইগ্রাম" },
          { en: "Lalpur", bn: "লালপুর" }
        ]
      },
      {
        en: "Joypurhat",
        bn: "জয়পুরহাট",
        upazilas: [
          { en: "Joypurhat Sadar", bn: "জয়পুরহাট সদর" },
          { en: "Panchbibi", bn: "পাঁচবিবি" },
          { en: "Akkelpur", bn: "আক্কেলপুর" }
        ]
      },
      {
        en: "Chapainawabganj",
        bn: "চাঁপাইনবাবগঞ্জ",
        upazilas: [
          { en: "Chapainawabganj Sadar", bn: "চাঁপাইনবাবগঞ্জ সদর" },
          { en: "Sibganj", bn: "শিবগঞ্জ" },
          { en: "Gomastapur", bn: "গোমস্তাপুর" }
        ]
      }
    ]
  },
  {
    en: "Khulna",
    bn: "খুলনা",
    districts: [
      {
        en: "Khulna",
        bn: "খুলনা",
        upazilas: [
          { en: "Rupsha", bn: "রূপসা" },
          { en: "Sonadanga", bn: "সোনাডাঙ্গা" },
          { en: "Khalishpur", bn: "খালিশপুর" },
          { en: "Phultala", bn: "ফুলতলা" },
          { en: "Dumuria", bn: "ডুমুরিয়া" }
        ]
      },
      {
        en: "Jashore",
        bn: "যশোর",
        upazilas: [
          { en: "Jashore Sadar", bn: "যশোর সদর" },
          { en: "Jhikargachha", bn: "ঝিকরগাছা" },
          { en: "Chougachha", bn: "চৌগাছা" },
          { en: "Sharsha", bn: "শার্শা" }
        ]
      },
      {
        en: "Bagerhat",
        bn: "বাগেরহাট",
        upazilas: [
          { en: "Bagerhat Sadar", bn: "বাগেরহাট সদর" },
          { en: "Mongla", bn: "মোংলা" },
          { en: "Fakirhat", bn: "ফকিরহাট" },
          { en: "Rampal", bn: "রামপাল" }
        ]
      },
      {
        en: "Satkhira",
        bn: "সাতক্ষীরা",
        upazilas: [
          { en: "Satkhira Sadar", bn: "সাতক্ষীরা সদর" },
          { en: "Kalaroa", bn: "কলারোয়া" },
          { en: "Tala", bn: "তালাই" }
        ]
      },
      {
        en: "Kushtia",
        bn: "কুষ্টিয়া",
        upazilas: [
          { en: "Kushtia Sadar", bn: "কুষ্টিয়া সদর" },
          { en: "Kumarkhali", bn: "কুমারখালী" },
          { en: "Mirpur", bn: "মিরপুর" },
          { en: "Vheramara", bn: "ভেড়ামারা" }
        ]
      },
      {
        en: "Jhenaidah",
        bn: "ঝিনাইদহ",
        upazilas: [
          { en: "Jhenaidah Sadar", bn: "ঝিনাইদহ সদর" },
          { en: "Shailkupa", bn: "শৈলকুপা" },
          { en: "Harinakundu", bn: "হরিণাকুণ্ডু" }
        ]
      },
      {
        en: "Chuadanga",
        bn: "চুয়াডাঙ্গা",
        upazilas: [
          { en: "Chuadanga Sadar", bn: "চুয়াডাঙ্গা সদর" },
          { en: "Alamdanga", bn: "আলমডাঙ্গা" },
          { en: "Damurhuda", bn: "দামুড়হুদা" }
        ]
      },
      {
        en: "Meherpur",
        bn: "মেহেরপুর",
        upazilas: [
          { en: "Meherpur Sadar", bn: "মেহেরপুর সদর" },
          { en: "Mujibnagar", bn: "মুজিবনগর" }
        ]
      },
      {
        en: "Magura",
        bn: "মাগুরা",
        upazilas: [
          { en: "Magura Sadar", bn: "মাগুরা সদর" },
          { en: "Sreepur", bn: "শ্রীপুর" },
          { en: "Shalikha", bn: "শালিখা" }
        ]
      },
      {
        en: "Narail",
        bn: "নড়াইল",
        upazilas: [
          { en: "Narail Sadar", bn: "নড়াইল সদর" },
          { en: "Lohagara", bn: "লোহাগড়া" }
        ]
      }
    ]
  },
  {
    en: "Barishal",
    bn: "বরিশাল",
    districts: [
      {
        en: "Barishal",
        bn: "বরিশাল",
        upazilas: [
          { en: "Barishal Sadar", bn: "বরিশাল সদর" },
          { en: "Babuganj", bn: "বাবুগঞ্জ" },
          { en: "Uzirpur", bn: "উজিরপুর" },
          { en: "Banaripara", bn: "বানারীপাড়া" }
        ]
      },
      {
        en: "Patuakhali",
        bn: "পটুয়াখালী",
        upazilas: [
          { en: "Patuakhali Sadar", bn: "পটুয়াখালী সদর" },
          { en: "Bauphal", bn: "বাউফল" },
          { en: "Galachipa", bn: "গলাচিপা" }
        ]
      },
      {
        en: "Bhola",
        bn: "ভোলা",
        upazilas: [
          { en: "Bhola Sadar", bn: "ভোলা সদর" },
          { en: "Lalmohan", bn: "লালmohan" },
          { en: "Char Fasson", bn: "চরফ্যাশন" }
        ]
      },
      {
        en: "Pirojpur",
        bn: "পিরোজপুর",
        upazilas: [
          { en: "Pirojpur Sadar", bn: "পিরোজপুর সদর" },
          { en: "Kawkhali", bn: "কাউখালী" },
          { en: "Nesarabad", bn: "নেছারাবাদ" }
        ]
      },
      {
        en: "Barguna",
        bn: "বরগুনা",
        upazilas: [
          { en: "Barguna Sadar", bn: "বরগুনা সদর" },
          { en: "Amtali", bn: "আমতলী" },
          { en: "Patharghata", bn: "পাথরঘাটা" }
        ]
      },
      {
        en: "Jhalokati",
        bn: "ঝালকাঠি",
        upazilas: [
          { en: "Jhalokati Sadar", bn: "ঝালকাঠি সদর" },
          { en: "Nalchity", bn: "নলছিটি" }
        ]
      }
    ]
  },
  {
    en: "Sylhet",
    bn: "সিলেট",
    districts: [
      {
        en: "Sylhet",
        bn: "সিলেট",
        upazilas: [
          { en: "Sylhet Sadar", bn: "সিলেট সদর" },
          { en: "Biswanath", bn: "বিশ্বনাথ" },
          { en: "Fenchuganj", bn: "ফেঞ্চুগঞ্জ" },
          { en: "Golapganj", bn: "গোলাপগঞ্জ" },
          { en: "Beanibazar", bn: "বিয়ানীবাজার" }
        ]
      },
      {
        en: "Moulvibazar",
        bn: "মৌলভীবাজার",
        upazilas: [
          { en: "Moulvibazar Sadar", bn: "মৌলভীবাজার সদর" },
          { en: "Sreemangal", bn: "শ্রীমঙ্গল" },
          { en: "Kamalganj", bn: "কমলগঞ্জ" },
          { en: "Kulaura", bn: "কুলাউড়া" }
        ]
      },
      {
        en: "Habiganj",
        bn: "হবিগঞ্জ",
        upazilas: [
          { en: "Habiganj Sadar", bn: "হবিগঞ্জ সদর" },
          { en: "Chunarughat", bn: "চুনারুঘাট" },
          { en: "Madhabpur", bn: "মাধবপুর" }
        ]
      },
      {
        en: "Sunamganj",
        bn: "সুনামগঞ্জ",
        upazilas: [
          { en: "Sunamganj Sadar", bn: "সুনামগঞ্জ সদর" },
          { en: "Chhatak", bn: "ছাতক" },
          { en: "Jagannathpur", bn: "জগন্নাথপুর" }
        ]
      }
    ]
  },
  {
    en: "Rangpur",
    bn: "রংপুর",
    districts: [
      {
        en: "Rangpur",
        bn: "রংপুর",
        upazilas: [
          { en: "Rangpur Sadar", bn: "রংপুর সদর" },
          { en: "Mitapukur", bn: "মিঠাপুকুর" },
          { en: "Pirganj", bn: "পীরগঞ্জ" },
          { en: "Pirgacha", bn: "পীরগাছা" }
        ]
      },
      {
        en: "Dinajpur",
        bn: "দিনাজপুর",
        upazilas: [
          { en: "Dinajpur Sadar", bn: "দিনাজপুর সদর" },
          { en: "Biral", bn: "বিরল" },
          { en: "Birganj", bn: "বীরগঞ্জ" },
          { en: "Parbatipur", bn: "পার্বতীপুর" }
        ]
      },
      {
        en: "Kurigram",
        bn: "কুড়িগ্রাম",
        upazilas: [
          { en: "Kurigram Sadar", bn: "কুড়িগ্রাম সদর" },
          { en: "Ulipur", bn: "উলিপুর" },
          { en: "Nageshwari", bn: "নাগেশ্বরী" }
        ]
      },
      {
        en: "Gaibandha",
        bn: "গাইবান্ধা",
        upazilas: [
          { en: "Gaibandha Sadar", bn: "গাইবান্ধা সদর" },
          { en: "Gobindaganj", bn: "গোবিন্দগঞ্জ" },
          { en: "Sadhullapur", bn: "সাদুল্লাপুর" }
        ]
      },
      {
        en: "Nilphamari",
        bn: "নীলফামারী",
        upazilas: [
          { en: "Nilphamari Sadar", bn: "নীলফামারী সদর" },
          { en: "Saidpur", bn: "সৈয়দপুর" },
          { en: "Domar", bn: "ডোমার" }
        ]
      },
      {
        en: "Thakurgaon",
        bn: "ঠাকুরগাঁও",
        upazilas: [
          { en: "Thakurgaon Sadar", bn: "ঠাকুরগাঁও সদর" },
          { en: "Pirganj", bn: "পীরগঞ্জ" },
          { en: "Baliadangi", bn: "বালিয়াডাঙ্গী" }
        ]
      },
      {
        en: "Panchagarh",
        bn: "পঞ্চগড়",
        upazilas: [
          { en: "Panchagarh Sadar", bn: "পঞ্চগড় সদর" },
          { en: "Tetulia", bn: "তেঁতুলিয়া" },
          { en: "Debiganj", bn: "দেবীগঞ্জ" }
        ]
      },
      {
        en: "Lalmonirhat",
        bn: "লালমনিরহাট",
        upazilas: [
          { en: "Lalmonirhat Sadar", bn: "লালমনিরহাট সদর" },
          { en: "Aditmari", bn: "আদিতমারী" },
          { en: "Kaliganj", bn: "কালীগঞ্জ" }
        ]
      }
    ]
  },
  {
    en: "Mymensingh",
    bn: "ময়মনসিংহ",
    districts: [
      {
        en: "Mymensingh",
        bn: "ময়মনসিংহ",
        upazilas: [
          { en: "Mymensingh Sadar", bn: "ময়মনসিংহ সদর" },
          { en: "Trishal", bn: "ত্রিশাল" },
          { en: "Bhaluka", bn: "ভালুকা" },
          { en: "Gafargaon", bn: "গফরগাঁও" },
          { en: "Muktagachha", bn: "মুক্তাগাছা" }
        ]
      },
      {
        en: "Jamalpur",
        bn: "জামালপুর",
        upazilas: [
          { en: "Jamalpur Sadar", bn: "জামালপুর সদর" },
          { en: "Sarishabari", bn: "সরিষাবাড়ী" },
          { en: "Melandah", bn: "মেলান্দহ" }
        ]
      },
      {
        en: "Netrokona",
        bn: "নেত্রকোণা",
        upazilas: [
          { en: "Netrokona Sadar", bn: "নেত্রকোণা সদর" },
          { en: "Durgapur", bn: "দুর্গাপুর" },
          { en: "Mohanganj", bn: "মোহনগঞ্জ" }
        ]
      },
      {
        en: "Sherpur",
        bn: "শেরপুর",
        upazilas: [
          { en: "Sherpur Sadar", bn: "শেরপুর সদর" },
          { en: "Nakla", bn: "নকলা" },
          { en: "Nalitabari", bn: "নালিতাবাড়ী" }
        ]
      }
    ]
  }
];
