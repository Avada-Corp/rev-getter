const req = {
  account: { subdomain: "arthemcap", id: "31317822", _links: { self: "https://arthemcap.amocrm.ru" } },
  leads: {
    update: [
      {
        id: "51649854",
        name: "Новый клиент ЛК",
        status_id: "60832630",
        old_status_id: "66516110",
        price: "0",
        responsible_user_id: "10138350",
        last_modified: "1743433928",
        modified_user_id: "10986146",
        created_user_id: "0",
        date_create: "1742071039",
        pipeline_id: "7293458",
        account_id: "31317822",
        custom_fields: [
          { id: "2704983", name: "Проявленный интерес", values: [{ value: "Подключение из ЛК" }] },
          { id: "2705005", name: "Финальное предложение", values: [{ value: "Стандартные условия" }] },
          { id: "2820333", name: "Реферал", values: [{ value: "https://t.me/humbit" }] },
        ],
        created_at: "1742071039",
        updated_at: "1743433928",
      },
    ],
  },
};
const req2 = {
  account: { subdomain: "arthemcap", id: "31317822", _links: { self: "https://arthemcap.amocrm.ru" } },
  leads: {
    note: [
      {
        note: {
          text: "test 44",
          attachement: "",
          date_create: "2025-03-31 18:12:08",
          note_type: "4",
          element_type: "2",
          element_id: "51649854",
          catalog_id: "0",
          group_id: "0",
          timestamp_x: "2025-03-31 18:12:08",
          account_id: "31317822",
          metadata:
            '{"event_source":{"id":10986146,"author_name":"\\u0412\\u0438\\u0442\\u0430\\u043b\\u0438\\u0439","type":1}}', // Декодированное значение author_name: "Виталий"
          created_by: "10986146",
          modified_by: "10986146",
          main_user_id: "10138350",
          id: "466746291",
          created_at: "1743433928",
          updated_at: "1743433928",
        },
      },
    ],
  },
};
