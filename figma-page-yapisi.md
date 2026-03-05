# LMS MVP - Figma Sayfa Yapisi

Bu dokuman, `design-todo.md` listesini Figma'da dogrudan kurulabilir bir dosya yapisina donusturur.

## 1. Dosya Adi

`LMS MVP - Admin + Student`

## 2. Sayfa Hiyerarsisi (Figma Pages)

1. `00_Readme_Scope`
2. `01_Foundations`
3. `02_Component_Library`
4. `03_Flows`
5. `04_Wireframes_LowFi`
6. `05_Screens_HiFi_Student`
7. `06_Screens_HiFi_Admin`
8. `07_States_Errors_Responsive`
9. `08_Prototype`
10. `09_Handoff_Dev`

## 3. Sayfa Icerikleri

## `00_Readme_Scope`

Olusturulacak frame'ler:
- `Project_Summary`
- `MVP_In_Scope`
- `MVP_Out_Of_Scope`
- `Routes_Map`
- `RBAC_Rules`

Not:
- `plan.md` kabul kriterlerini aynen bu sayfaya kopyala.

## `01_Foundations`

Olusturulacak frame'ler:
- `Color_System`
- `Typography_System`
- `Spacing_Grid`
- `Radius_Shadow_Border`
- `Semantic_Colors_Success_Warning_Error_Info`
- `Iconography`

Not:
- Tasarim token isimleri gelistirme tarafinda birebir kullanilabilir formatta olsun (ornek: `color.bg.surface`, `space.16`).

## `02_Component_Library`

Olusturulacak frame'ler:
- `Buttons`
- `Inputs_Forms`
- `Select_Checkbox_Switch`
- `Table`
- `Cards`
- `Tabs`
- `Modal_Drawer`
- `Toast_Alerts`
- `Progress_Badge`
- `Pagination_Search_Filter`
- `Video_Player_Block`
- `Sidebar_Topbar_Breadcrumb`

Not:
- Tum component'lerde en az `default/hover/focus/disabled/error` durumlarini olustur.

## `03_Flows`

Olusturulacak frame'ler:
- `Flow_Student_Login_to_Watch`
- `Flow_Student_Continue_Learning`
- `Flow_Admin_Create_User_Assign_Course`
- `Flow_Admin_Create_Course_Module_Lesson`
- `Flow_Admin_Reset_Password`

Not:
- Her flow frame'inde baslangic ekrani, karar noktasi ve cikis sonucu belirtilsin.

## `04_Wireframes_LowFi`

Olusturulacak frame'ler (route bazli):
- `WF_Login` -> `/(auth)/login`
- `WF_Student_Courses` -> `/app`
- `WF_Student_Course_Detail` -> `/app/course/[courseId]`
- `WF_Student_Lesson` -> `/app/lesson/[lessonId]`
- `WF_Admin_Dashboard` -> `/admin`
- `WF_Admin_Users` -> `/admin/users`
- `WF_Admin_User_Detail` -> `/admin/users/[userId]`
- `WF_Admin_Courses` -> `/admin/courses`
- `WF_Admin_Course_Edit` -> `/admin/courses/[courseId]`
- `WF_Admin_Course_Content` -> `/admin/courses/[courseId]/content`

Not:
- Bu sayfada sadece yerlesim ve bilgi onceligi netlestirilir; final stil uygulanmaz.

## `05_Screens_HiFi_Student`

Olusturulacak frame'ler:
- `ST_Login`
- `ST_Course_List`
- `ST_Course_Detail_Modules_Lessons`
- `ST_Course_Detail_Continue_Button`
- `ST_Lesson_Player_Default`
- `ST_Lesson_Player_In_Progress`
- `ST_Lesson_Player_Completed`

Zorunlu UI kurallari:
- Kurs kartinda ilerleme yuzdesi gorunmeli.
- "Devam Et" en son `IN_PROGRESS` veya ilk tamamlanmamis lesson'a gitmeli.

## `06_Screens_HiFi_Admin`

Olusturulacak frame'ler:
- `AD_Dashboard`
- `AD_Users_List`
- `AD_User_Create_Modal`
- `AD_User_Detail`
- `AD_User_Reset_Password_Modal`
- `AD_Courses_List`
- `AD_Course_Create_Modal`
- `AD_Course_Edit`
- `AD_Course_Content_Modules`
- `AD_Course_Content_Lessons`
- `AD_Assignment_Add_Remove`

Zorunlu UI kurallari:
- Kullanici olusturmada gecici sifre tek sefer gosterim alani olmali.
- Silme/reset/atama kaldirma islemleri onay adimi icermeli.

## `07_States_Errors_Responsive`

Olusturulacak frame'ler:
- `State_Loading_All_Key_Screens`
- `State_Empty_Student_No_Assignment`
- `State_Empty_Admin_No_Data`
- `State_Error_Api`
- `State_Forbidden_403`
- `State_Not_Found_404`
- `Responsive_Mobile`
- `Responsive_Tablet`
- `Responsive_Desktop`
- `A11y_Keyboard_Focus_Order`

Not:
- Her kritik ekran icin en az bir loading, empty ve error varyanti olustur.

## `08_Prototype`

Olusturulacak frame'ler:
- `Prototype_Student_End_To_End`
- `Prototype_Admin_End_To_End`
- `Prototype_RBAC_Fallbacks`

Akislar:
- Student login -> kurs listesi -> kurs detay -> lesson izleme.
- Admin login -> user olusturma -> kurs atama -> course content duzenleme.

## `09_Handoff_Dev`

Olusturulacak frame'ler:
- `Route_to_Frame_Mapping`
- `Component_to_API_Field_Mapping`
- `Interaction_Specs`
- `Validation_Rules`
- `Edge_Cases`
- `Ready_For_Dev_Checklist`

Checklist:
- Tum route'larin en az 1 HiFi frame'i var.
- Tum kritik state'lerin frame'i var.
- Component varyantlari tanimli.
- Handoff notlari API endpoint'lerle uyumlu.

## 4. Isimlendirme Standarti

Frame adlari:
- Student: `ST_<Screen>_<Variant>`
- Admin: `AD_<Screen>_<Variant>`
- State: `STATE_<Type>_<Screen>`

Ornek:
- `ST_Course_Detail_Default`
- `AD_Users_List_Default`
- `STATE_Error_ST_Lesson_Player`

## 5. Tasarimdan Gelistirmeye Gecis Sirasi

1. `01_Foundations`
2. `02_Component_Library`
3. `04_Wireframes_LowFi`
4. `05_Screens_HiFi_Student`
5. `06_Screens_HiFi_Admin`
6. `07_States_Errors_Responsive`
7. `08_Prototype`
8. `09_Handoff_Dev`
