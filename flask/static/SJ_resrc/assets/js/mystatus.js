$(document).ready(function() { 


    $("#result_depress").click(function() {  
        $('#myChart').remove(); // this is my <canvas> element
        $('#result_chart').append('<canvas id="myChart"></canvas>');
        result_chart("우울증");
      });  

    $("#result_self_esteem").click(function() {
        $('#myChart').remove(); // this is my <canvas> element
        $('#result_chart').append('<canvas id="myChart"></canvas>');
        result_chart("자존감");
    });


    function result_chart(test){
        if (test == "우울증") {
            title = "우울증 검사 결과";
            data = $('#result_d').val();
            explain = $('#result_d_e').val();

        }
        else if (test == "자존감") {
            title = "자존감 검사 결과";
            data = $('#result_s').val();
            explain = $('#result_s_e').val();
        }
        data = string_parse(data);
        explain = string_parse(explain);
        //검사 차트
        var context = document
            .getElementById('myChart')
            .getContext('2d');
        var myChart = new Chart(context, {
            type: 'bar', // 차트의 형태
            data: { 
                datasets: [
                    { //데이터
                        label: title, //차트 제목
                        fill: false, // line 형태일 때, 선 안쪽을 채우는지 안채우는지
                        data: data,
                        backgroundColor: [
                            //색상
                            '#d3daea',
                        ]
                    }
                ]
            },
            options: {
                scales: {
                    yAxes: [
                        {
                            ticks: {
                                beginAtZero: true
                            }
                        }
                    ]
                }
            },
            plugins: {
                tooltip: {
                  callbacks: {
                    footer: explain,
                  }
                }
              }
        });

        function string_parse(data){
            data = data.replace("[", "");
            data = data.replace("]", "");
            data = data.replace("(", "");
            data = data.replace(")", "");
            data = data.replaceAll("'", "");

            data = data.split(",");
            return data;
        }
    }



})